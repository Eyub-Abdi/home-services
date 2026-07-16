import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:zanzibar_mobile/core/theme/app_theme.dart';
import 'package:zanzibar_mobile/shared/models/enums.dart';
import 'package:zanzibar_mobile/shared/widgets/app_states.dart';
import 'package:zanzibar_mobile/shared/widgets/status_badge.dart';

Widget _host(Widget child) =>
    MaterialApp(theme: AppTheme.light, home: Scaffold(body: child));

void main() {
  testWidgets('StatusBadge renders its label (label + colour, not colour alone)',
      (tester) async {
    await tester.pumpWidget(
        _host(StatusBadge.fundiRequest(FundiRequestStatus.accepted)));
    expect(find.text('Accepted'), findsOneWidget);
  });

  testWidgets('AppEmptyState teaches and exposes a CTA', (tester) async {
    var tapped = false;
    await tester.pumpWidget(_host(AppEmptyState(
      icon: Icons.inbox_outlined,
      title: 'No listings yet',
      message: 'New listings appear here.',
      actionLabel: 'Browse',
      onAction: () => tapped = true,
    )));

    expect(find.text('No listings yet'), findsOneWidget);
    expect(find.text('New listings appear here.'), findsOneWidget);

    await tester.tap(find.text('Browse'));
    expect(tapped, isTrue);
  });

  testWidgets('AppErrorView offers a retry action', (tester) async {
    var retried = false;
    await tester.pumpWidget(_host(
        AppErrorView(message: 'No connection', onRetry: () => retried = true)));

    expect(find.text('No connection'), findsOneWidget);
    await tester.tap(find.text('Try again'));
    expect(retried, isTrue);
  });
}
