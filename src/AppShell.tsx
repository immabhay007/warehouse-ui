import { useState } from "react";
import {
  AppBar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import MapIcon from "@mui/icons-material/Map";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import LogoutIcon from "@mui/icons-material/Logout";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth";
import { Role } from "./api";

const DRAWER_WIDTH = 240;

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  roles?: Role[]; // undefined = all authenticated
}

const NAV: NavItem[] = [
  { label: "Warehouse map", to: "/", icon: <MapIcon /> },
  { label: "Shuttle", to: "/shuttle", icon: <LocalShippingIcon /> },
  { label: "Dashboard", to: "/dashboard", icon: <DashboardIcon />, roles: ["admin", "auditor"] },
  { label: "Users", to: "/users", icon: <PeopleIcon />, roles: ["admin"] },
];

export default function AppShell() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  const items = NAV.filter((n) => !n.roles || (user && n.roles.includes(user.role)));

  const drawer = (
    <Box sx={{ width: DRAWER_WIDTH }} role="navigation">
      <Toolbar>
        <Typography variant="subtitle1" fontWeight={600}>
          Warehouse
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {items.map((item) => {
          const active = item.to === "/" ? loc.pathname === "/" : loc.pathname.startsWith(item.to);
          return (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              selected={active}
              onClick={() => setMobileOpen(false)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
        <Divider sx={{ my: 1 }} />
        <ListItemButton
          onClick={() => {
            logout();
            nav("/login", { replace: true });
          }}
        >
          <ListItemIcon>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Sign out" />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setMobileOpen(true)}
              aria-label="open menu"
              sx={{ mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Warehouse Management
          </Typography>
          {user && (
            <Box sx={{ textAlign: "right", lineHeight: 1.1 }}>
              <Typography variant="body2" data-testid="current-user">
                {user.username}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }} data-testid="current-role">
                {user.role}
              </Typography>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isMobile ? "temporary" : "permanent"}
          open={isMobile ? mobileOpen : true}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              top: { xs: 0, md: 64 },
              height: { xs: "100%", md: "calc(100% - 64px)" },
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: 8,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}