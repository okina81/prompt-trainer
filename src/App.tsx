import Nav from './components/Nav';
import HomePage from './pages/HomePage';
import ChallengePage from './pages/ChallengePage';
import HistoryPage from './pages/HistoryPage';
import LeaderboardPage from './pages/LeaderboardPage';
import CustomPage from './pages/CustomPage';
import { useStore } from './store';

export default function App() {
  const { currentPage } = useStore();

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <HomePage />;
      case 'challenge': return <ChallengePage />;
      case 'history': return <HistoryPage />;
      case 'leaderboard': return <LeaderboardPage />;
      case 'custom': return <CustomPage />;
    }
  };

  return (
    <>
      <Nav />
      <main>{renderPage()}</main>
    </>
  );
}
