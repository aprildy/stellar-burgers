import { selectSession } from '@selectors';
import { AppHeaderUI } from '@ui';

import { useSelector } from '@services/store';

export const AppHeader = (): React.JSX.Element => {
  const userName = useSelector(selectSession).user?.name;

  return <AppHeaderUI userName={userName} />;
};
