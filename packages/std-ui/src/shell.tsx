// The app shell (plan 0033, §1.4): a sidebar on wide screens, a header with
// a menu drawer on phones, the user menu with the language and the theme.
import { Button, Drawer, Dropdown, Grid, Layout, Typography, theme as antTheme } from "antd";
import { useState, type ReactNode } from "react";
import { languages, useLang, useT, type ShellProps } from "@tycheg/reasonr-runtime";
import { UiProvider, useTheme, type Mode } from "./theme";

const langNames: Record<string, string> = { en: "English", de: "Deutsch" };

/** Shell is the standard app shell inside the theme. */
export function Shell(props: ShellProps) {
  return (
    <UiProvider>
      <Frame {...props} />
    </UiProvider>
  );
}

function Frame({ title, user, menu, messages, content, onLogout }: ShellProps) {
  const screens = Grid.useBreakpoint();
  const phone = !screens.md;
  const [open, setOpen] = useState(false);
  const { token } = antTheme.useToken();
  const t = useT();
  const { lang, setLang } = useLang();
  const { mode, setMode } = useTheme();
  const userMenu = {
    items: [
      { key: "lang", label: t("language"), children: languages.map((l) => ({ key: "lang:" + l, label: langNames[l] ?? l, disabled: l === lang })) },
      { key: "theme", label: t("theme"), children: (["light", "dark", "system"] as Mode[]).map((m) => ({ key: "theme:" + m, label: t(m), disabled: m === mode })) },
      { type: "divider" as const },
      { key: "logout", label: t("signOut") },
    ],
    onClick: ({ key }: { key: string }) => {
      if (key === "logout") onLogout();
      else if (key.startsWith("lang:")) setLang(key.slice(5) as never);
      else if (key.startsWith("theme:")) setMode(key.slice(6) as Mode);
    },
  };
  const header = (
    <Layout.Header
      style={{
        background: token.colorBgContainer, borderBottom: `1px solid ${token.colorBorderSecondary}`,
        display: "flex", alignItems: "center", gap: 12, padding: phone ? "0 12px" : "0 24px", position: "sticky", top: 0, zIndex: 10,
      }}
    >
      {phone && <Button data-rr="shell:menu" aria-label={t("menu")} onClick={() => setOpen(true)}>☰</Button>}
      {phone && <Typography.Text strong style={{ flex: 1 }} ellipsis>{title}</Typography.Text>}
      {!phone && <span style={{ flex: 1 }} />}
      <Dropdown menu={userMenu} trigger={["click"]}>
        <Button type="text" data-rr="user">{user}</Button>
      </Dropdown>
      <Button data-rr="shell:logout" onClick={onLogout} style={phone ? { display: "none" } : undefined}>{t("signOut")}</Button>
    </Layout.Header>
  );
  const body = (
    <Layout.Content style={{ padding: phone ? 12 : 24, maxWidth: 1400, width: "100%", margin: "0 auto" }}>
      {messages}
      {content as ReactNode}
    </Layout.Content>
  );
  if (phone) {
    return (
      <Layout style={{ minHeight: "100vh" }}>
        {header}
        <Drawer placement="left" open={open} onClose={() => setOpen(false)} title={title} width={280} styles={{ body: { padding: 0 } }}>
          <div onClick={() => setOpen(false)}>{menu}</div>
        </Drawer>
        {body}
      </Layout>
    );
  }
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Layout.Sider theme="light" width={232} style={{ borderRight: `1px solid ${token.colorBorderSecondary}`, background: token.colorBgContainer }}>
        <Typography.Title level={5} style={{ padding: "20px 24px 4px", margin: 0 }}>{title}</Typography.Title>
        {menu}
      </Layout.Sider>
      <Layout>
        {header}
        {body}
      </Layout>
    </Layout>
  );
}
