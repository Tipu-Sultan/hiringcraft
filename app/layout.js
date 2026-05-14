import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';
import { Toaster } from 'react-hot-toast';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata = {
  title: 'HiringCraft — Your Career, Crafted',
  description: 'Find your dream job or hire the perfect talent with HiringCraft',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className={`${jakarta.className} antialiased`}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1a1a2e',
                color: '#e0e0f0',
                border: '1px solid #2a2a4a',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#6c63ff', secondary: '#1a1a2e' } },
              error: { iconTheme: { primary: '#f44336', secondary: '#1a1a2e' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
