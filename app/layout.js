import "./globals.css";

export const metadata = {
  title: "rexnh · key console",
  description: "Key validation console for rexnh scripts",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
