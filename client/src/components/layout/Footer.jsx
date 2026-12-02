
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-white border-t px-6 py-5">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} RoomVibe. All rights reserved.
        </p>

        <div className="flex items-center gap-5 text-xs text-gray-500">
          <Link
            to="/privacy"
            className="hover:text-indigo-600"
          >
            Privacy
          </Link>

          <Link
            to="/terms"
            className="hover:text-indigo-600"
          >
            Terms
          </Link>

          <Link
            to="/contact"
            className="hover:text-indigo-600"
          >
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
