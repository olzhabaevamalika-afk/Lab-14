import './globals.css';

/**
 * Root layout — required by Next.js App Router.
 *
 * This file replaces the old `pages/_app.js` + `pages/_document.js` combo.
 * It must render the <html> and <body> tags exactly once.
 * Every page in the app is wrapped by this layout automatically.
 */
export const metadata = {
  title: 'Simple Chat',
  description: 'Real-time chat application powered by WebSockets',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
