import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import "./cinema.css";
export const metadata = { title: "The World Beyond the Lie • Metropolis" };
export default function Layout({ children }) {
  return (
    <html lang="cs">
      <body>{children}</body>
    </html>
  );
}
