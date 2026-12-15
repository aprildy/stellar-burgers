import { AppHeader, IngredientDetails, Modal, OrderInfo } from '@components';
import {
  ConstructorPage,
  Feed,
  Login,
  Register,
  ForgotPassword,
  ResetPassword,
  Profile,
  ProfileOrders,
  NotFound404,
} from '@pages';
import { selectCatalog, selectSession } from '@selectors';
import { loadIngredients } from '@slices/ingredients';
import { restoreSession, clearError, completeLogoutRedirect } from '@slices/user';
import { Preloader } from '@ui';
import { clsx } from 'clsx';
import { useEffect } from 'react';
import {
  Navigate,
  Routes,
  Route,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
  type Location,
} from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

import { ProtectedRoute } from '../protected-route';

import '../../index.css';

import styles from './app.module.css';

const CatalogRoute = (): React.JSX.Element => {
  const { ingredients, isLoading, error } = useSelector(selectCatalog);
  if (isLoading) return <Preloader />;
  if (error || !ingredients.length)
    return (
      <p className={clsx(styles.message, 'text text_type_main-medium')}>
        {error ?? 'Нет ингредиентов'}
      </p>
    );
  return <Outlet />;
};

const Details = ({ modal = false }: { modal?: boolean }): React.JSX.Element => {
  const { number } = useParams();
  const navigate = useNavigate();
  const title = number ? '#' + number.padStart(6, '0') : 'Детали ингредиента';
  const content = number ? <OrderInfo fromList={modal} /> : <IngredientDetails />;
  if (modal)
    return (
      <Modal title={title} onClose={() => void navigate(-1)}>
        {content}
      </Modal>
    );
  return (
    <main className={styles.detailPageWrap}>
      <h1
        className={clsx(
          styles.detailHeader,
          'text',
          number ? 'text_type_digits-default' : 'text_type_main-large'
        )}
      >
        {title}
      </h1>
      {content}
    </main>
  );
};

const detailRoutes = (modal: boolean): React.JSX.Element => (
  <>
    <Route element={<CatalogRoute />}>
      <Route path="/ingredients/:id" element={<Details modal={modal} />} />
    </Route>
    <Route path="/feed/:number" element={<Details modal={modal} />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/profile/orders/:number" element={<Details modal={modal} />} />
    </Route>
  </>
);

const App = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { redirectAfterLogout } = useSelector(selectSession);
  const atLogin = location.pathname === '/login' && !location.state;
  useEffect(() => {
    if (redirectAfterLogout && atLogin) dispatch(completeLogoutRedirect());
  }, [atLogin, dispatch, redirectAfterLogout]);
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch, location.pathname]);
  const background = (location.state as { background?: Location } | null)?.background;
  useEffect(() => {
    void dispatch(restoreSession());
    void dispatch(loadIngredients());
  }, [dispatch]);
  if (redirectAfterLogout && !atLogin) return <Navigate to="/login" replace />;

  return (
    <div className={styles.app}>
      <AppHeader />
      <Routes location={background ?? location}>
        <Route element={<CatalogRoute />}>
          <Route path="/" element={<ConstructorPage />} />
        </Route>
        <Route path="/feed" element={<Feed />} />
        <Route element={<ProtectedRoute guestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/orders" element={<ProfileOrders />} />
        </Route>
        {detailRoutes(false)}
        <Route path="*" element={<NotFound404 />} />
      </Routes>
      {background && <Routes>{detailRoutes(true)}</Routes>}
    </div>
  );
};
export default App;
