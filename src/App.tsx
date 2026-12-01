import { lazy, Suspense } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Routes,
  Route,
  useLocation,
  Link,
  Navigate,
  useParams,
} from "react-router-dom";
import { MotionProvider } from "./components/MotionProvider";
import { legacyAliases, getProject } from "./data/content";
import Header from "./components/Header";
import Home from "./pages/Home";
import AdminToolbar from "./components/AdminToolbar";

const IndexPage = lazy(() => import("./pages/IndexPage"));
const ProjectPage = lazy(() => import("./pages/ProjectPage"));
const About = lazy(() => import("./pages/About"));
const Admin = lazy(() => import("./pages/Admin"));

function LegacyPage() {
  const { "*": path = "" } = useParams();
  if (path === "bio") return <Navigate to="/about" replace />;
  if (path === "home-page") return <Navigate to="/" replace />;
  const alias = legacyAliases[path] || legacyAliases[`/${path}`];
  if (alias)
    return (
      <Navigate
        to={alias.startsWith("/") ? alias : `/project/${alias}`}
        replace
      />
    );
  const project = getProject(path);
  if (project) return <Navigate to={`/project/${project.slug}`} replace />;
  return (
    <div className="not-found">
      <Header theme="light" />
      <span className="eyebrow">A little off course</span>
      <h1>
        There’s more
        <br />
        sky this way.
      </h1>
      <Link to="/" className="text-link">
        Return to the ascent
      </Link>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: reduced ? 0 : 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduced ? 0 : -8 }}
        transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <Suspense
          fallback={
            <div className="page-loading" aria-label="Loading page">
              <span />
            </div>
          }
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/index" element={<IndexPage />} />
            <Route path="/about" element={<About />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/project/:slug" element={<ProjectPage />} />
            <Route path="*" element={<LegacyPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <AnimatedRoutes />
      <AdminToolbar />
    </MotionProvider>
  );
}
