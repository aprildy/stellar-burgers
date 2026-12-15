import {
  BurgerIcon,
  ListIcon,
  ProfileIcon,
  Logo,
} from '@krgaa/react-developer-burger-ui-components';
import { clsx } from 'clsx';
import { Link, useLocation } from 'react-router-dom';

import type { TAppHeaderUIProps } from './type';

import styles from './app-header.module.css';

export const AppHeaderUI = ({ userName }: TAppHeaderUIProps): React.JSX.Element => {
  const { pathname } = useLocation();
  const home = pathname === '/' || pathname.startsWith('/ingredients/');
  const feed = pathname === '/feed' || pathname.startsWith('/feed/');
  const profile = pathname === '/profile' || pathname.startsWith('/profile/');
  return (
    <header className={styles.header}>
      <nav className={clsx(styles.menu, 'p-4')}>
        <div className={styles.menu_part_left}>
          <Link to="/" className={clsx(styles.link, home && styles.link_active)}>
            <BurgerIcon type={home ? 'primary' : 'secondary'} />
            <p className="text text_type_main-default ml-2 mr-10">Конструктор</p>
          </Link>
          <Link to="/feed" className={clsx(styles.link, feed && styles.link_active)}>
            <ListIcon type={feed ? 'primary' : 'secondary'} />
            <p className="text text_type_main-default ml-2">Лента заказов</p>
          </Link>
        </div>
        <Link to="/" className={styles.logo} aria-label="На главную">
          <Logo className="" />
        </Link>
        <Link
          to="/profile"
          className={clsx(
            styles.link,
            styles.link_position_last,
            profile && styles.link_active
          )}
        >
          <ProfileIcon type={profile ? 'primary' : 'secondary'} />
          <p className="text text_type_main-default ml-2">
            {userName ?? 'Личный кабинет'}
          </p>
        </Link>
      </nav>
    </header>
  );
};
