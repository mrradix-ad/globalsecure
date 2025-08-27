import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Shield, Menu, X, ChevronDown, LogIn } from "lucide-react";

const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const location = useLocation();
  const isBlogPage =
    location.pathname === "/blog" || location.pathname.startsWith("/blog/");
  const isInternshipPage = location.pathname === "/internship";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { name: "Home", path: "/" },
    { name: "Verify Certificate", path: "/verify-certificate" },
    { name: "Internship Program", path: "/internship" },
    { name: "About Us", path: "/about" },
    { name: "Blog", path: "/blog" },
    { name: "Services", path: "/services" },
    { name: "Contact", path: "/contact" },
  ];

  const services = [
    "Cybersecurity Training",
    "Ethical Hacking",
    "AI/ML Development",
    "Web Development",
    "Data Analytics",
    "Python Programming",
    "Penetration Testing",
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-100"
            : "bg-gradient-to-r from-gray-900 via-black to-red-900"
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <Shield
                className={`w-8 h-8 ${
                  isScrolled ? "text-red-600" : "text-white"
                } transition-colors`}
              />
              <span
                className={`text-xl font-bold ${
                  isScrolled ? "text-gray-900" : "text-white"
                } transition-colors`}
              >
                Global Securelayer X
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`text-sm font-medium transition-colors hover:scale-105 transform duration-200 ${
                    location.pathname === item.path
                      ? isScrolled
                        ? "text-red-600"
                        : "text-red-200"
                      : isScrolled
                      ? "text-gray-700 hover:text-red-600"
                      : "text-white hover:text-red-200"
                  }`}
                >
                  {item.name}
                </Link>
              ))}

              {/* Services Dropdown */}
              <div className="relative">
                <button
                  onMouseEnter={() => setIsServicesOpen(true)}
                  onMouseLeave={() => setIsServicesOpen(false)}
                  className={`flex items-center text-sm font-medium transition-colors hover:scale-105 transform duration-200 ${
                    isScrolled
                      ? "text-gray-700 hover:text-red-600"
                      : "text-white hover:text-red-200"
                  }`}
                >
                  Services
                  <ChevronDown className="ml-1 w-4 h-4" />
                </button>

                {isServicesOpen && (
                  <div
                    className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-100 py-2"
                    onMouseEnter={() => setIsServicesOpen(true)}
                    onMouseLeave={() => setIsServicesOpen(false)}
                  >
                    <Link
                      to="/services"
                      className="block px-4 py-2 text-sm font-medium text-gray-900 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      All Services
                    </Link>
                    <div className="border-t border-gray-100 my-1"></div>
                    <Link
                      to="/services/cybersecurity"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      Cybersecurity Training
                    </Link>
                    <Link
                      to="/services/web-development"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      Web Development
                    </Link>
                    <Link
                      to="/services/ai-ml"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      AI/ML Training
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {isInternshipPage && (
                <Link
                  to="/intern/login"
                  className={`flex items-center px-4 py-2 ${
                    isScrolled
                      ? "text-red-600 border border-red-600"
                      : "text-white border border-white"
                  } rounded-full hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-300`}
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Intern Login
                </Link>
              )}
              <Link
                to="/internship"
                className="px-6 py-2 bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-700 hover:to-blue-700 text-white font-medium rounded-full transition-all duration-300 hover:scale-105"
              >
                Apply Now
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`md:hidden p-2 rounded-full transition-all ${
                isScrolled
                  ? "text-gray-600 hover:bg-gray-100"
                  : "text-white hover:bg-white/10"
              }`}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed top-16 left-0 right-0 bg-white shadow-xl">
            <div className="px-4 py-6 space-y-4">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-4 py-3 text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  {item.name}
                </Link>
              ))}
              {/* Blogger Login Button in Mobile Menu - Only show on blog pages */}
              {isBlogPage && (
                <Link
                  to="/blogger/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-4 py-3 text-white bg-gradient-to-r from-red-600 to-blue-600 text-center rounded-lg"
                >
                  Blogger Login
                </Link>
              )}
              {/* Intern Login Button in Mobile Menu - Only show on internship page */}
              {isInternshipPage && (
                <Link
                  to="/intern/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-4 py-3 text-white bg-gradient-to-r from-blue-600 to-red-600 text-center rounded-lg"
                >
                  Intern Login
                </Link>
              )}
              <Link
                to="/internship"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-4 py-3 bg-gradient-to-r from-red-600 to-blue-600 text-white text-center rounded-lg"
              >
                Apply for Internship
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
