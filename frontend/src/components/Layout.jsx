import Sidebar from './Sidebar';

const Layout = ({ children, title }) => {
  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        {title && <h1 className="page-title">{title}</h1>}
        {children}
      </main>
    </div>
  );
};

export default Layout;
