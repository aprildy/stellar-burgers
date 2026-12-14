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
import { clsx } from 'clsx';
import {
  Routes,
  Route,
  useLocation,
  useNavigate,
  useParams,
  type Location,
} from 'react-router-dom';

import '../../index.css';

import styles from './app.module.css';

const Details = ({ modal = false }: { modal?: boolean }): React.JSX.Element => {
  const { number } = useParams();
  const navigate = useNavigate();
  const title = number ? '#' + number.padStart(6, '0') : 'Детали ингредиента';
  const content = number ? <OrderInfo /> : <IngredientDetails />;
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
  <Route>
    <Route path="/ingredients/:id" element={<Details modal={modal} />} />
    <Route path="/feed/:number" element={<Details modal={modal} />} />
    <Route>
      <Route path="/profile/orders/:number" element={<Details modal={modal} />} />
    </Route>
  </Route>
);

const App = (): React.JSX.Element => {
  const location = useLocation();
  const background = (location.state as { background?: Location } | null)?.background;
  return (
    <div className={styles.app}>
      <AppHeader />
      <Routes location={background ?? location}>
        <Route>
          <Route path="/" element={<ConstructorPage />} />
          <Route path="/feed" element={<Feed />} />
        </Route>
        <Route>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        <Route>
          <Route path="/profile" element={<Profile />} />
          <Route>
            <Route path="/profile/orders" element={<ProfileOrders />} />
          </Route>
        </Route>
        {detailRoutes(false)}
        <Route path="*" element={<NotFound404 />} />
      </Routes>
      {background && <Routes>{detailRoutes(true)}</Routes>}
    </div>
  );
};
export default App;
