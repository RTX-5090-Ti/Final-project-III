import { Layout, Menu } from "antd";
import { TeamOutlined, IdcardOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";

const { Header, Sider, Content } = Layout;

export default function AppLayout({ children }) {
  const nav = useNavigate();
  const { pathname } = useLocation();

  const selectedKey = pathname.startsWith("/teacher-positions")
    ? "positions"
    : "teachers";

  return (
    <Layout className="min-h-screen">
      <Sider width={220} className="!bg-white">
        <div className="px-5 py-4 font-semibold">Teacher Manager</div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={({ key }) => {
            if (key === "teachers") nav("/");
            if (key === "positions") nav("/teacher-positions");
          }}
          items={[
            {
              key: "teachers",
              icon: <TeamOutlined />,
              label: "Giáo viên",
            },
            {
              key: "positions",
              icon: <IdcardOutlined />,
              label: "Vị trí công tác",
            },
          ]}
        />
      </Sider>

      <Layout>
        <Header className="!bg-white !px-6 flex items-center justify-between">
          <div className="font-medium">Hệ thống quản lý giáo viên</div>
        </Header>

        <Content className="p-6 bg-zinc-50">{children}</Content>
      </Layout>
    </Layout>
  );
}
