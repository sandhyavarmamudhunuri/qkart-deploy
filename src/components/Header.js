import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Avatar, Button, Stack } from "@mui/material";
import Box from "@mui/material/Box";
import React from "react";
import { useHistory, Link } from "react-router-dom";
import "./Header.css";

const Header = ({ children, hasHiddenAuthButtons }) => {
  const history = useHistory();
  const username = localStorage.getItem("username");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("balance");
    history.push("/login");
    window.location.reload();
  };

  return (
    <Box className="header">
      <Box className="header-title">
        <img src="logo_light.svg" alt="QKart-icon" onClick={() => history.push("/")} style={{ cursor: "pointer" }} />
      </Box>

      {children}

      {hasHiddenAuthButtons ? (
        <Button
          className="explore-button"
          startIcon={<ArrowBackIcon />}
          variant="text"
          onClick={() => history.push("/")}
        >
          Back to explore
        </Button>
      ) : username ? (
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar alt={username} src="avatar.png" />
          <Box>{username}</Box>
          <Button variant="text" onClick={logout}>
            LOGOUT
          </Button>
        </Stack>
      ) : (
        <Stack direction="row" spacing={1}>
          <Button className="explore-button" startIcon={<ArrowBackIcon />} variant="text" onClick={() => history.push("/")}>
            Back to explore
          </Button>
          <Link to="/login">
            <Button variant="text">LOGIN</Button>
          </Link>
          <Link to="/register">
            <Button variant="contained">REGISTER</Button>
          </Link>
        </Stack>
      )}
    </Box>
  );
};

export default Header;