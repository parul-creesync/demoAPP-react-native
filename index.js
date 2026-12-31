import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import ErrorBoundary from './android/app/src/main/components/ErrorBoundary';

import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'https://7913573070921a74563b9450c64b5822@o4512683741020160.ingest.us.sentry.io/4512683744624640',
  sendDefaultPii: false,
  
  
});

setBackgroundMessageHandler(getMessaging(), async message => {
  console.log('Background message:', message.messageId);
});

const Root = () => (
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

AppRegistry.registerComponent(appName, () => Root);

