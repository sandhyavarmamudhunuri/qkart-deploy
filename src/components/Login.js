import { Button, CircularProgress, Stack, TextField } from "@mui/material";
import { Box } from "@mui/system";
import axios from "axios";
import { useSnackbar } from "notistack";
import React, { useState } from "react";
import { useHistory, Link } from "react-router-dom";
import { config } from "../App";
import Footer from "./Footer";
import Header from "./Header";
import "./Login.css";

const Login = () => {
  const { enqueueSnackbar } = useSnackbar();
  const history = useHistory();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (formData) => {
    setLoading(true);
    try {
      const response = await axios.post(`${config.endpoint}/auth/login`, formData);
      persistLogin(response.data.token, response.data.username, response.data.balance);
      enqueueSnackbar("Logged in successfully", { variant: "success" });
      history.push("/");
    } catch (error) {
      if (error.response && error.response.status === 400) {
        enqueueSnackbar(error.response.data.message, { variant: "error" });
      } else {
        enqueueSnackbar("Something went wrong. Check that the backend is running and reachable", { variant: "error" });
      }
    } finally {
      setLoading(false);
    }
  };

  const validateInput = (data) => {
    if (!data.username) {
      enqueueSnackbar("Username is a required field", { variant: "warning" });
      return false;
    }
    if (!data.password) {
      enqueueSnackbar("Password is a required field", { variant: "warning" });
      return false;
    }
    return true;
  };

  const persistLogin = (token, username, balance) => {
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
    localStorage.setItem("balance", balance);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = { username, password };
    if (validateInput(formData)) {
      login(formData);
    }
  };

  return (
    <Box display="flex" flexDirection="column" justifyContent="space-between" minHeight="100vh">
      <Header hasHiddenAuthButtons />
      <Box className="content">
        <Stack spacing={2} className="form" component="form" onSubmit={handleSubmit}>
          <h2 className="title">Login</h2>
          <TextField id="username" label="Username" variant="outlined" title="Username" name="username" placeholder="Enter Username" value={username} onChange={(event) => setUsername(event.target.value)} fullWidth />
          <TextField id="password" label="Password" variant="outlined" name="password" type="password" helperText="Password must be atleast 6 characters length" placeholder="Enter a password with minimum 6 characters" value={password} onChange={(event) => setPassword(event.target.value)} fullWidth />
          <Button className="button" variant="contained" type="submit" disabled={loading}>
            {loading ? <CircularProgress size={24} color="inherit" /> : "LOGIN TO QKART"}
          </Button>
          <p className="secondary-action">
            Don't have an account? <Link className="link" to="/register">Register now</Link>
          </p>
        </Stack>
      </Box>
      <Footer />
    </Box>
  );
};

export default Login;