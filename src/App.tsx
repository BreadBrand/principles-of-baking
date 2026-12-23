import { useState, useEffect, useEffectEvent, useMemo, useRef } from 'react';
import { useIntl } from 'react-intl';
import './App.css';
import Tab from './Components/TabComponents/tab';
import useFetchRecipes from './Hooks/UseFetchRecipes';
import Header from './Components/Header/header';
import Landing from './Components/Landing/landing';
import GetStarted from './Components/GetStarted/getStarted';
import LearningStep from './Components/LearningStep/learningStep';
import AboutMe from './Components/AboutMe/aboutMe';
import BlogList from './Components/BlogList/blogList';
import BlogPost from './Components/BlogPost/blogPost';
import OwnerRoute from './Components/OwnerRoute/ownerRoute';
import NewPostPage from './Components/PostEditor/newPostPage';
import EditPostPage from './Components/PostEditor/editPostPage';
import NotFound from './Components/NotFound/notFound';
import { Route, Routes } from 'react-router';
import ViewTransitionRouter from './Components/ViewTransitionRouter/viewTransitionRouter';
import { LoginModal } from './Components/Login/Login';
import { Toast } from './Components/Toast/Toast';
import { useAuth } from './Context/AuthContext';
import { useToast } from './Hooks/useToast';
import { DrawerProvider } from './Context/DrawerProvider';
import SideDrawer from './Components/SideDrawer/sideDrawer';
import { RecipeContext } from './Context/RecipeContext';
import { RecipeActionsContext } from './Context/RecipeActionsContext';
import { ToastContext } from './Context/ToastContext';
import IosInstallPrompt from './Components/IosInstallPrompt/iosInstallPrompt';
import { InstallPromptProvider } from './Context/InstallPromptProvider';

function App() {
  const { recipes, error, refresh } = useFetchRecipes();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const { user } = useAuth();
  const { toasts, addToast, removeToast } = useToast();
  const intl = useIntl();
  const prevUser = useRef(user);
  const toastActions = useMemo(() => ({ addToast }), [addToast]);
  const recipeActions = useMemo(() => ({ refreshRecipes: refresh }), [refresh]);

  const [prevUserForModalClose, setPrevUserForModalClose] = useState(user);
  if (user !== prevUserForModalClose) {
    setPrevUserForModalClose(user);
    if (user) setIsLoginOpen(false);
  }

  const showWelcome = useEffectEvent((displayName: string | null) => {
    const name = displayName || intl.formatMessage({ id: "app.friend", defaultMessage: "friend" });
    addToast(intl.formatMessage({ id: "app.welcome", defaultMessage: "Welcome, {name}!" }, { name }));
  });

  const showLoggedOut = useEffectEvent(() => {
    addToast(intl.formatMessage({ id: "app.loggedOut", defaultMessage: "You have logged out." }));
  });

  const showFetchError = useEffectEvent(() => {
    addToast(intl.formatMessage({ id: "app.fetchError", defaultMessage: "Error fetching recipes." }), "error");
  });

  useEffect(() => {
    if (user === undefined) return;
    if (user) {
      showWelcome(user.displayName);
    } else if (prevUser.current) {
      showLoggedOut();
    }
    prevUser.current = user;
  }, [user]);

  useEffect(() => {
    if (error) {
      showFetchError();
    }
  }, [error]);

  return (
    <RecipeContext.Provider value={recipes}>
      <RecipeActionsContext.Provider value={recipeActions}>
      <ToastContext.Provider value={toastActions}>
      <InstallPromptProvider>
      <DrawerProvider>
      <ViewTransitionRouter>
        <a className="skipLink" href="#main-content">
          {intl.formatMessage({ id: "app.skipToContent", defaultMessage: "Skip to main content" })}
        </a>
        <Header openLogin={() => setIsLoginOpen(true)} />
        <SideDrawer openLogin={() => setIsLoginOpen(true)} />
          <main id="main-content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/tab" element={<Tab />} />
            <Route path="/tab/recipes/:id" element={<Tab />} />
            <Route path="/learn" element={<GetStarted />} />
            <Route path="/learning/step/:step" element={<LearningStep />} />
            <Route path="/blog" element={<BlogList />} />
            <Route path="/blog/new" element={<OwnerRoute><NewPostPage /></OwnerRoute>} />
            <Route path="/blog/:id/edit" element={<OwnerRoute><EditPostPage /></OwnerRoute>} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/about-me" element={<AboutMe />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </main>
        </ViewTransitionRouter>
        <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
        <IosInstallPrompt />
        <div className="toastContainer" aria-live="polite">
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </div>
      </DrawerProvider>
      </InstallPromptProvider>
      </ToastContext.Provider>
      </RecipeActionsContext.Provider>
    </RecipeContext.Provider>
  );
}

export default App
