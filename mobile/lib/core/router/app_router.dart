import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/application/auth_controller.dart';
import '../../features/auth/presentation/customer_login_screen.dart';
import '../../features/auth/presentation/customer_register_screen.dart';
import '../../features/auth/presentation/fundi_login_screen.dart';
import '../../features/auth/presentation/landing_screen.dart';
import '../../features/auth/presentation/splash_screen.dart';
import '../../features/buyer_leads/presentation/buyer_lead_screen.dart';
import '../../features/customer/presentation/customer_shell.dart';
import '../../features/fundi_mode/presentation/fundi_jobs_screen.dart';
import '../../features/fundi_mode/presentation/fundi_profile_screen.dart';
import '../../features/fundi_mode/presentation/fundi_shell.dart';
import '../../features/fundis_directory/presentation/fundi_detail_screen.dart';
import '../../features/fundis_directory/presentation/fundis_by_service_screen.dart';
import '../../features/fundis_directory/presentation/request_fundi_screen.dart';
import '../../features/fundis_directory/presentation/services_screen.dart';
import '../../features/listings/presentation/listing_detail_screen.dart';
import '../../features/listings/presentation/listings_screen.dart';
import '../../features/listings/presentation/request_viewing_screen.dart';
import '../../features/my_requests/presentation/my_requests_screen.dart';
import '../../features/profile/presentation/customer_profile_screen.dart';
import '../../shared/models/enums.dart';
import '../../shared/models/session_user.dart';

/// Route path constants (avoid stringly-typed navigation bugs).
class Routes {
  static const splash = '/splash';
  static const landing = '/landing';
  static const customerLogin = '/login/customer';
  static const customerRegister = '/register/customer';
  static const fundiLogin = '/login/fundi';

  // Customer shell
  static const browse = '/browse';
  static const fundis = '/fundis';
  static const myRequests = '/my-requests';
  static const account = '/account';

  // Fundi shell
  static const fundiJobs = '/fundi/jobs';
  static const fundiAccount = '/fundi/account';
}

final _customerBrowseKey = GlobalKey<NavigatorState>(debugLabel: 'browse');
final _customerFundisKey = GlobalKey<NavigatorState>(debugLabel: 'cfundis');
final _customerRequestsKey = GlobalKey<NavigatorState>(debugLabel: 'crequests');
final _customerAccountKey = GlobalKey<NavigatorState>(debugLabel: 'caccount');
final _rootKey = GlobalKey<NavigatorState>(debugLabel: 'root');

final routerProvider = Provider<GoRouter>((ref) {
  // Bridge the auth provider to a Listenable so go_router re-evaluates redirects
  // whenever the session changes (login / logout / token expiry).
  final refresh = ValueNotifier(0);
  ref.listen(authControllerProvider, (_, _) => refresh.value++);
  ref.onDispose(refresh.dispose);

  return GoRouter(
    navigatorKey: _rootKey,
    initialLocation: Routes.splash,
    refreshListenable: refresh,
    redirect: (context, state) {
      final auth = ref.read(authControllerProvider);
      final loc = state.matchedLocation;

      // Still restoring a stored session → hold on the splash.
      if (auth.isLoading) {
        return loc == Routes.splash ? null : Routes.splash;
      }

      final SessionUser? user = auth.valueOrNull;
      final home = user == null
          ? Routes.landing
          : (user.role == UserRole.customer ? Routes.browse : Routes.fundiJobs);

      // Session is resolved — the splash has done its job, move on.
      if (loc == Routes.splash) return home;

      final onAuthFlow = loc == Routes.landing ||
          loc.startsWith('/login') ||
          loc.startsWith('/register');

      if (user == null) {
        return onAuthFlow ? null : Routes.landing;
      }

      // Signed in: keep each role inside its own area.
      if (user.role == UserRole.customer) {
        if (onAuthFlow || loc.startsWith('/fundi/')) return Routes.browse;
      } else {
        if (onAuthFlow || !loc.startsWith('/fundi/')) return Routes.fundiJobs;
      }
      return null;
    },
    routes: [
      GoRoute(path: Routes.splash, builder: (_, _) => const SplashScreen()),
      GoRoute(path: Routes.landing, builder: (_, _) => const LandingScreen()),
      GoRoute(
          path: Routes.customerLogin,
          builder: (_, _) => const CustomerLoginScreen()),
      GoRoute(
          path: Routes.customerRegister,
          builder: (_, _) => const CustomerRegisterScreen()),
      GoRoute(
          path: Routes.fundiLogin, builder: (_, _) => const FundiLoginScreen()),

      // ── Customer shell (4 tabs) ──────────────────────────────────────────
      StatefulShellRoute.indexedStack(
        builder: (_, _, shell) => CustomerShell(navigationShell: shell),
        branches: [
          StatefulShellBranch(
            navigatorKey: _customerBrowseKey,
            routes: [
              GoRoute(
                path: Routes.browse,
                builder: (_, _) => const ListingsScreen(),
                routes: [
                  GoRoute(
                    path: 'buyer-lead',
                    builder: (_, _) => const BuyerLeadScreen(),
                  ),
                  GoRoute(
                    path: 'listing/:id',
                    builder: (_, s) =>
                        ListingDetailScreen(listingId: s.pathParameters['id']!),
                    routes: [
                      GoRoute(
                        path: 'request-viewing',
                        builder: (_, s) => RequestViewingScreen(
                            listingId: s.pathParameters['id']!),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            navigatorKey: _customerFundisKey,
            routes: [
              GoRoute(
                path: Routes.fundis,
                builder: (_, _) => const ServicesScreen(),
                routes: [
                  GoRoute(
                    path: 'browse',
                    builder: (_, s) => FundisByServiceScreen(
                        service: s.uri.queryParameters['service'] ?? ''),
                  ),
                  GoRoute(
                    path: 'fundi/:id',
                    builder: (_, s) =>
                        FundiDetailScreen(fundiId: s.pathParameters['id']!),
                    routes: [
                      GoRoute(
                        path: 'request',
                        builder: (_, s) => RequestFundiScreen(
                            fundiId: s.pathParameters['id']!),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            navigatorKey: _customerRequestsKey,
            routes: [
              GoRoute(
                  path: Routes.myRequests,
                  builder: (_, _) => const MyRequestsScreen()),
            ],
          ),
          StatefulShellBranch(
            navigatorKey: _customerAccountKey,
            routes: [
              GoRoute(
                  path: Routes.account,
                  builder: (_, _) => const CustomerProfileScreen()),
            ],
          ),
        ],
      ),

      // ── Fundi shell (2 tabs) ─────────────────────────────────────────────
      StatefulShellRoute.indexedStack(
        builder: (_, _, shell) => FundiShell(navigationShell: shell),
        branches: [
          StatefulShellBranch(routes: [
            GoRoute(
                path: Routes.fundiJobs,
                builder: (_, _) => const FundiJobsScreen()),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(
                path: Routes.fundiAccount,
                builder: (_, _) => const FundiProfileScreen()),
          ]),
        ],
      ),
    ],
  );
});
