import { createBrowserRouter, type RouteObject } from 'react-router'
import { Loading, Skeleton } from '../components/ui/states'
import CatalogPage from '../features/catalog/CatalogPage'
import HomePage from '../features/catalog/HomePage'
import ProductPage from '../features/catalog/ProductPage'
import { ButuhAdmin, ButuhMasuk } from './guards'
import { HalamanError, NotFoundPage } from './NotFoundPage'
import { PublicLayout } from './PublicLayout'

// Halaman yang tidak dibuka pertama kali dimuat terpisah
const malas = (ambil: () => Promise<{ default: React.ComponentType }>): Pick<RouteObject, 'lazy'> => ({ lazy: async () => ({ Component: (await ambil()).default }) })
const auth = (nama: 'MasukPage' | 'DaftarPage' | 'ResetPasswordPage'): Pick<RouteObject, 'lazy'> => ({ lazy: async () => ({ Component: (await import('../features/auth/AuthPages'))[nama] }) })

export const router = createBrowserRouter([
  {
    ErrorBoundary: HalamanError,
    HydrateFallback: () => <Loading><div className="container-page py-10"><Skeleton className="h-10 w-60" /></div></Loading>,
    children: [
      {
        Component: PublicLayout,
        children: [
          { index: true, Component: HomePage },
          { path: 'katalog', Component: CatalogPage },
          { path: 'alat/:slug', Component: ProductPage },
          { path: 'keranjang', ...malas(() => import('../features/cart/CartPage')) },
          { path: 'masuk', ...auth('MasukPage') },
          { path: 'daftar', ...auth('DaftarPage') },
          { path: 'reset-password', ...auth('ResetPasswordPage') },
          {
            Component: ButuhMasuk,
            children: [
              { path: 'checkout', ...malas(() => import('../features/bookings/CheckoutPage')) },
              { path: 'pesanan', ...malas(() => import('../features/bookings/OrdersPage')) },
              { path: 'pesanan/:id', ...malas(() => import('../features/bookings/OrderPage')) },
              { path: 'profil', ...malas(() => import('../features/auth/ProfilPage')) },
            ],
          },
          { path: '*', Component: NotFoundPage },
        ],
      },
      {
        path: 'admin', Component: ButuhAdmin,
        children: [{
          ...malas(() => import('./AdminLayout')),
          children: [
            { index: true, ...malas(() => import('../features/admin/OverviewPage')) },
            { path: 'alat', ...malas(() => import('../features/admin/AdminProductsPage')) },
            { path: 'alat/:id', ...malas(() => import('../features/admin/AdminProductPage')) },
            { path: 'pesanan', ...malas(() => import('../features/admin/AdminOrdersPage')) },
            { path: 'pesanan/:id', ...malas(() => import('../features/admin/AdminOrderPage')) },
            { path: 'kalender', ...malas(() => import('../features/admin/CalendarPage')) },
          ],
        }],
      },
    ],
  },
])
