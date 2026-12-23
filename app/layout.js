import "./style.css";
export const metadata = { title: "The World Beyond the Lie • Metropolis" };
export default function Layout({ children }) {
  return (
    <html lang="cs">
      <body>{children}</body>
    </html>
  );
}
