import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/app-shell';
import { ProtectedRoute, PublicOnlyRoute } from '@/routes/protected-route';
import { LoginPage } from '@/pages/login';
import { DashboardPage } from '@/pages/dashboard';
import { ListingsPage } from '@/pages/listings/listings-page';
import { ListingDetailPage } from '@/pages/listings/listing-detail-page';
import { FundisPage } from '@/pages/fundis/fundis-page';
import { FundiDetailPage } from '@/pages/fundis/fundi-detail-page';
import { RequestsPage } from '@/pages/requests/requests-page';
import { RequestDetailPage } from '@/pages/requests/request-detail-page';
import { ViewingsPage } from '@/pages/viewings/viewings-page';
import { ViewingDetailPage } from '@/pages/viewings/viewing-detail-page';
import { LeadsPage } from '@/pages/leads/leads-page';
import { LeadDetailPage } from '@/pages/leads/lead-detail-page';
import { ProfilePage } from '@/pages/profile/profile-page';
import { NotFoundPage } from '@/pages/not-found';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* Protected app */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route path="/listings/:id" element={<ListingDetailPage />} />
            <Route path="/fundis" element={<FundisPage />} />
            <Route path="/fundis/:id" element={<FundiDetailPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/requests/:id" element={<RequestDetailPage />} />
            <Route path="/viewings" element={<ViewingsPage />} />
            <Route path="/viewings/:id" element={<ViewingDetailPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/leads/:id" element={<LeadDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
