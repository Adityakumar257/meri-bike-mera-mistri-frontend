import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  ChevronDown,
  Headset,
  Menu,
  Search,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import { LanguageSwitcher, useLanguage } from "../../contexts/LanguageContext";
import { CategoryService } from "../../services/api";
import { categoryPath, searchPath, slugify } from "../../utils/storeRoutes";
import { subscribeToCategoryCatalogUpdates } from "../../utils/categoryCatalogUpdates";
import "./MotorcycleStorefront.css";

const fallbackBikeBrands = ["Hero", "Honda", "Bajaj", "TVS", "Yamaha", "Suzuki", "Royal Enfield"];
const fallbackCategories = [
  { name: "Engine Parts", children: ["Piston Kit", "Cylinder Kit", "Crankshaft", "Engine Valves"] },
  { name: "Brake & Clutch", children: ["Brake Shoe", "Brake Disc", "Clutch Plate", "Clutch Cable"] },
  { name: "Electricals", children: ["Battery", "Spark Plug", "Wiring Harness", "Indicators"] },
  { name: "Body & Lights", children: ["Headlight", "Tail Light", "Mirrors", "Body Panels"] },
  { name: "Lubricants & Oils", children: ["Engine Oil", "Chain Lubricant", "Brake Fluid"] },
  { name: "Filters", children: ["Air Filter", "Oil Filter", "Fuel Filter"] },
  { name: "Drive Parts", children: ["Chain Sprocket", "Chain & Sprocket"] },
  { name: "Tools & Garage Equipments", children: ["Mechanic Tools", "Workshop Equipment", "Safety Gear"] }
].map((category) => ({
  ...category,
  slug: slugify(category.name),
  children: category.children.map((name) => ({ name, slug: slugify(name) }))
}));

const toSearchUrl = searchPath;

function Header() {
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState("");
  const [bikeBrands, setBikeBrands] = useState(fallbackBikeBrands);
  const [categoryMenu, setCategoryMenu] = useState(fallbackCategories);
  const navigate = useNavigate();
  const { getCartCount } = useCart();
  const { isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    let active = true;
    const fetchNavigation = () => {
      Promise.all([
        CategoryService.getByType("brand"),
        CategoryService.getMenu()
      ]).then(([brandResponse, menuResponse]) => {
        if (!active) return;
        setBikeBrands((brandResponse.data?.data || [])
          .filter((brand) => brand.featured)
          .map((brand) => brand.name));
        setCategoryMenu(menuResponse.data?.data?.categories || []);
      }).catch((error) => {
        console.error("Could not load navigation categories and brands:", error);
      });
    };

    fetchNavigation();
    const unsubscribe = subscribeToCategoryCatalogUpdates(fetchNavigation);

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (query) {
      navigate(toSearchUrl(query));
      setMobileOpen(false);
    }
  };

  const closeMenus = () => {
    setOpenMenu("");
    setMobileOpen(false);
  };

  const promotedCategories = categoryMenu
    .flatMap((category) => category.children || [])
    .slice(0, 5);

  const renderDropdown = (label, items, getHref = (item) => toSearchUrl(item)) => (
    <div
      className={`mbmm-nav-item ${openMenu === label ? "is-open" : ""}`}
      onMouseEnter={() => setOpenMenu(label)}
      onMouseLeave={() => setOpenMenu("")}
    >
      <button
        className="mbmm-nav-trigger"
        type="button"
        aria-expanded={openMenu === label}
        onClick={() => setOpenMenu(openMenu === label ? "" : label)}
      >
        {t(label)}
        <ChevronDown size={14} />
      </button>
      <div className="mbmm-dropdown">
        {items.map((item) => {
          const itemName = typeof item === "string" ? item : item.name;
          const href = getHref(item);
          return (
            <Link key={typeof item === "string" ? item : item._id || item.slug} to={href} onClick={closeMenus}>
              {t(itemName)}
            </Link>
          );
        })}
        <Link className="mbmm-dropdown-all" to="/category/all" onClick={closeMenus}>
          {t('Browse all parts')}
        </Link>
      </div>
    </div>
  );

  const renderCategoryDropdown = (category) => {
    const menuKey = category._id || category.slug;
    const categoryHref = categoryPath(category.slug || slugify(category.name));

    return (
      <div
        key={menuKey}
        className={`mbmm-nav-item ${openMenu === menuKey ? "is-open" : ""}`}
        onMouseEnter={() => setOpenMenu(menuKey)}
        onMouseLeave={() => setOpenMenu("")}
      >
        <button
          className="mbmm-nav-trigger"
          type="button"
          aria-expanded={openMenu === menuKey}
          onClick={() => setOpenMenu(openMenu === menuKey ? "" : menuKey)}
        >
          {t(category.name)}
          <ChevronDown size={14} />
        </button>
        <div className="mbmm-dropdown">
          <Link to={categoryHref} onClick={closeMenus}>{t(`All ${category.name}`)}</Link>
          {(category.children || []).map((child) => (
            <Link
              key={child._id || child.slug}
              to={categoryPath(child.slug || slugify(child.name))}
              onClick={closeMenus}
            >
              {t(child.name)}
            </Link>
          ))}
          <Link className="mbmm-dropdown-all" to="/category/all" onClick={closeMenus}>
            {t("Browse all parts")}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <header className="mbmm-header">
      <div className="mbmm-topbar">
        <div className="mbmm-topbar-inner">
          <span><BadgeCheck size={14} /> {t('100% Genuine & OEM Spare Parts')}</span>
          <span>{t('All India Delivery')}</span>
          <span>{t('MOQ: 5 PCS Minimum')}</span>
          <a href="tel:+918506911777">+91 85069 11777</a>
          <a href="https://wa.me/918506911777" target="_blank" rel="noreferrer"><Headset size={14} /> {t('WhatsApp Support')}</a>
          <Link to="/signup">{t('Become a Retailer')} <i /> {t('Register')}</Link>
        </div>
      </div>

      <div className="mbmm-mainbar">
        <div className="mbmm-mainbar-inner">
          <Link to="/" className="mbmm-logo" aria-label="Meri Bike Mera Mistri home" onClick={closeMenus}>
            <img className="mbmm-official-logo" src="/mbmm-logo.webp" alt="Meri Bike Mera Mistri — Bike Parts, Accessories & More" />
          </Link>

          <form className="mbmm-search" onSubmit={submitSearch} role="search">
            <input
              aria-label={t('Search spare parts')}
              placeholder={t('Search by Part Number, Part Name or Bike Model...')}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit" aria-label="Search"><Search size={20} /></button>
          </form>

          <div className="mbmm-header-actions">
            <LanguageSwitcher className="mbmm-header-language" />
            <Link className="mbmm-action-button mbmm-login" to={isAuthenticated ? "/account" : "/login"}>
              <UserRound size={17} /> {isAuthenticated ? t('My Account') : t('Retailer Login')}
            </Link>
            {!isAuthenticated ? (
              <Link className="mbmm-action-button mbmm-bulk" to="/bulkorder">{t('Bulk Order')}</Link>
            ) : (
              <button className="mbmm-action-button mbmm-login" type="button" onClick={logout}>{t('Sign out')}</button>
            )}
            <Link className="mbmm-cart" to="/cart" aria-label={`Cart, ${getCartCount()} items`}>
              <ShoppingCart size={26} />
              <span>{getCartCount()}</span>
            </Link>
          </div>

          <button
            type="button"
            className="mbmm-mobile-toggle"
            aria-label={t(mobileOpen ? "Close menu" : "Open menu")}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <form className="mbmm-search mbmm-mobile-search" onSubmit={submitSearch} role="search">
          <input
            aria-label={t('Search spare parts')}
            placeholder={t('Search parts, brands or bike model...')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit" aria-label="Search"><Search size={19} /></button>
        </form>
      </div>

      <nav className={`mbmm-navigation ${mobileOpen ? "is-mobile-open" : ""}`} aria-label="Main navigation">
        <div className="mbmm-navigation-inner">
          <Link className="mbmm-home-link" to="/" onClick={closeMenus}>{t('Home')}</Link>
          {renderDropdown("Bike Wise", bikeBrands)}
          {categoryMenu.slice(0, 8).map(renderCategoryDropdown)}
          {promotedCategories.map((category) => (
            <Link
              className="mbmm-home-link"
              key={`promoted-${category._id || category.slug}`}
              to={categoryPath(category.slug || slugify(category.name))}
              onClick={closeMenus}
            >
              {t(category.name)}
            </Link>
          ))}
          <div className="mbmm-mobile-links">
            <Link to="/signup" onClick={closeMenus}>{t('Become a Retailer')}</Link>
            <Link to="/bulkorder" onClick={closeMenus}>{t('Bulk Order')}</Link>
            {isAuthenticated && <button type="button" onClick={() => { logout(); closeMenus(); }}>{t('Sign out')}</button>}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Header;
