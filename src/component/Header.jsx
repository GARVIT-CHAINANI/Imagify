import { Menu } from "antd";
import logo from "../assets/logo.png";

import "./header.css";

const navItems = [
  { key: "1", label: "Services" },
  { key: "2", label: "AI Tools" },
  { key: "3", label: "About Us" },
  { key: "4", label: "Account" },
];

const Header = () => {
  return (
    <header className="header-wrapper">
      <div className="logo-container">
        <img className="logo" src={logo} alt="Imagify Logo" />
        <div className="title">
          <h2>Imagify</h2>
        </div>
      </div>
      <Menu mode="horizontal" items={navItems} className="top-nav" />
    </header>
  );
};

export default Header;
