import { Inter } from 'next/font/google';
import './globals.css';
import { DataProvider } from '@/lib/DataContext';
import AppShell from '@/components/AppShell';

const inter = Inter({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700', '800'] });

export const metadata = {
  title: 'FeeFlow — Student Fee Management System',
  description: 'Modern fee management system for schools, colleges, hostels and coaching institutes',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DataProvider>
          <AppShell>{children}</AppShell>
        </DataProvider>
      </body>
    </html>
  );
}
