import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChefHat, Flame, Pizza, Sprout } from 'lucide-react';
import AppHeader from '../components/AppHeader';
import ActiveOrderStrip from '../components/ActiveOrderStrip';
import BottomNav from '../components/BottomNav';
import Footer from '../components/Footer';
import HowItWorks from '../components/HowItWorks';
import PizzaCard from '../components/PizzaCard';
import { getUser } from '../services/session';
import { getPizzas } from '../services/pizzaService';
import '../styles/home.css';

function Home() {
  const navigate = useNavigate();
  const user = getUser();

  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadPizzas() {
      if (!getUser()) {
        setLoading(false);
        return;
      }
      try {
        const data = await getPizzas();
        if (!cancelled) setPizzas(data.pizza);
      } catch (loadError) {
        if (!cancelled) setError(loadError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPizzas();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="home-page">
      <AppHeader />
      <main className="home-main">
        <section className="home-hero">
          <img className="home-hero__photo" src="/hero-pizza.jpg" alt="" fetchPriority="high" />
          <div className="home-hero__content">
            <p className="home-hero__eyebrow">
              <Flame size={18} aria-hidden="true" />
              {user ? 'Welcome back, ' + user.name.split(' ')[0] : 'Baked to order'}
            </p>
            <h1 className="home-hero__title">
              Your pizza.<br /><em>Your way.</em>
            </h1>
            <p className="home-hero__subtitle">
              Pick a favorite from the menu or build your own, from the crust to the last topping.
            </p>
            <div className="home-hero__actions">
              <Link className="btn btn--primary" to="/menu">
                View menu <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btn home-hero__build" to="/pizza-builder">Build your own</Link>
            </div>
          </div>
        </section>

        <HowItWorks />

        <section className="home-builder-banner">
          <div className="home-builder-banner__content">
            <span className="home-builder-banner__chip">
              <ChefHat size={13} />
              Pizza Customizer
            </span>
            <h2 className="home-builder-banner__title">
              Build Your <span>Own Pizza</span>
            </h2>
            <p className="home-builder-banner__text">
              Choose a crust, add your sauce and cheese, then pile on your favorite toppings.
            </p>
            <button
              className="btn btn--primary"
              type="button"
              onClick={() => navigate('/pizza-builder')}
            >
              Start Building
              <ArrowRight size={18} />
            </button>
          </div>
          <div className="home-builder-banner__art" aria-hidden="true">
            <div className="home-builder-banner__ring" />
            <img
              className="home-builder-banner__pizza"
              src="/uploads/pizzas/margherita.jpg"
              alt=""
            />
            <span className="home-builder-banner__topping home-builder-banner__topping--1">
              <Sprout size={16} />
            </span>
            <span className="home-builder-banner__topping home-builder-banner__topping--2">
              <Flame size={16} />
            </span>
            <span className="home-builder-banner__topping home-builder-banner__topping--3">
              <ChefHat size={16} />
            </span>
          </div>
        </section>

        <section className="home-section">
          <div className="home-section__head">
            <h2 className="home-section__title">Our Menu</h2>
          </div>

          {!user && (
            <div className="home-menu-panel">
              <div className="home-menu-panel__icon" aria-hidden="true">
                <Pizza size={24} />
              </div>
              <p>Log in or create an account to see the menu and order.</p>
              <div className="home-account-actions">
                <Link className="btn btn--secondary btn--small" to="/login">Login</Link>
                <Link className="btn btn--primary btn--small" to="/register">Register</Link>
              </div>
            </div>
          )}

          {user && loading && (
            <div className="home-menu-panel">
              <div className="home-menu-panel__spinner" aria-hidden="true" />
              <p>Loading the menu&hellip;</p>
            </div>
          )}

          {user && !loading && error && (
            <div className="home-menu-panel">
              <div className="home-menu-panel__icon" aria-hidden="true">
                <Pizza size={24} />
              </div>
              <p>{error}</p>
              <button className="btn btn--secondary btn--small" type="button" onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          )}

          {user && !loading && !error && pizzas.length === 0 && (
            <div className="home-menu-panel">
              <div className="home-menu-panel__icon" aria-hidden="true">
                <Pizza size={24} />
              </div>
              <p>No pizzas on the menu yet.</p>
            </div>
          )}

          {user && !loading && !error && pizzas.length > 0 && (
            <>
              <div className="home-pizzas">
                {pizzas.slice(0, 4).map((pizza) => (
                  <PizzaCard key={pizza._id} pizza={pizza} />
                ))}
              </div>
              <div className="home-browse">
                <button className="home-browse__link" type="button" onClick={() => navigate('/menu')}>
                  Browse the full menu
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}

          <ActiveOrderStrip />
        </section>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}

export default Home;
