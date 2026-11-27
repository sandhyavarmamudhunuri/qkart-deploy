import { CreditCard, Delete } from "@mui/icons-material";
import {
  Button,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Box } from "@mui/system";
import axios from "axios";
import { useSnackbar } from "notistack";
import React, { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { config } from "../App";
import Cart, { getTotalCartValue, generateCartItemsFrom } from "./Cart";
import "./Checkout.css";
import Footer from "./Footer";
import Header from "./Header";

const Checkout = () => {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [addresses, setAddresses] = useState({ all: [], selected: "" });
  const [newAddress, setNewAddress] = useState({
    isAddingNewAddress: false,
    value: "",
  });
  const history = useHistory();
  const { enqueueSnackbar } = useSnackbar();
  const token = localStorage.getItem("token");

  // ---------- FETCH ----------
  const fetchCart = async (token) => {
    try {
      const res = await axios.get(`${config.endpoint}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    } catch (e) {
      if (e.response && e.response.status === 401) history.push("/login");
      return null;
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${config.endpoint}/products`);
      return res.data;
    } catch (e) {
      return null;
    }
  };

  const getAddresses = async (token) => {
    try {
      const res = await axios.get(`${config.endpoint}/user/addresses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAddresses({ ...addresses, all: res.data });
    } catch (e) {
      enqueueSnackbar("Could not fetch addresses. Check that the backend is running, reachable and returns valid JSON.", {
        variant: "error",
      });
    }
  };

  useEffect(() => {
    const onLoadHandler = async () => {
      if (!token) {
        history.push("/login");
        return;
      }
      const cartData = await fetchCart(token);
      const productsData = await fetchProducts();
      if (cartData && productsData) {
        const cartDetails = await generateCartItemsFrom(cartData, productsData);
        setItems(cartDetails);
        setProducts(productsData);
      }
      await getAddresses(token);
    };
    onLoadHandler();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- ADDRESSES ----------
  const addAddress = async (token, newAddress) => {
    try {
      const res = await axios.post(
        `${config.endpoint}/user/addresses`,
        { address: newAddress.value },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAddresses({ ...addresses, all: res.data });
      setNewAddress({ isAddingNewAddress: false, value: "" });
      enqueueSnackbar("Address added", { variant: "success" });
    } catch (e) {
      enqueueSnackbar("Could not add address", { variant: "error" });
    }
  };

  const deleteAddress = async (token, addressId) => {
    try {
      const res = await axios.delete(
        `${config.endpoint}/user/addresses/${addressId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAddresses({ ...addresses, all: res.data });
      enqueueSnackbar("Address deleted", { variant: "success" });
    } catch (e) {
      enqueueSnackbar("Could not delete address", { variant: "error" });
    }
  };

  // ---------- VALIDATE + CHECKOUT ----------
  const validateRequest = (items, addresses) => {
    const total = getTotalCartValue(items);
    const balance = Number(localStorage.getItem("balance"));
    if (balance < total) {
      enqueueSnackbar(
        "You do not have enough balance in your wallet for this purchase",
        { variant: "warning" }
      );
      return false;
    }
    if (addresses.all.length === 0) {
      enqueueSnackbar("Please add a new address before proceeding.", {
        variant: "warning",
      });
      return false;
    }
    if (!addresses.selected) {
      enqueueSnackbar("Please select one shipping address to proceed.", {
        variant: "warning",
      });
      return false;
    }
    return true;
  };

  const performCheckout = async (token, items, addresses) => {
    if (!validateRequest(items, addresses)) return;
    try {
      await axios.post(
        `${config.endpoint}/cart/checkout`,
        { addressId: addresses.selected },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      enqueueSnackbar("Order placed successfully", { variant: "success" });
      const newBalance = Number(localStorage.getItem("balance")) - getTotalCartValue(items);
      localStorage.setItem("balance", newBalance);
      history.push("/thanks");
    } catch (e) {
      enqueueSnackbar("Could not place order", { variant: "error" });
    }
  };

  // ---------- UI: Address List ----------
  const AddressList = () => {
    if (addresses.all.length === 0) {
      return (
        <Box my="1rem">
          <Typography>No addresses found for this account. Please add one to proceed</Typography>
        </Box>
      );
    }
    return (
      <Stack spacing={2} my="1rem">
        {addresses.all.map((addr) => (
          <Box
            key={addr._id}
            className={addresses.selected === addr._id ? "address-item selected" : "address-item"}
            onClick={() => setAddresses({ ...addresses, selected: addr._id })}
            sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2, border: "1px solid #ccc", borderRadius: 1, cursor: "pointer" }}
          >
            <Typography>{addr.address}</Typography>
            <Button startIcon={<Delete />} onClick={(e) => { e.stopPropagation(); deleteAddress(token, addr._id); }}>
              Delete
            </Button>
          </Box>
        ))}
      </Stack>
    );
  };

  return (
    <>
      <Header />
      <Grid container>
        <Grid item xs={12} md={9}>
          <Box className="shipping-container" minHeight="100vh">
            <Typography color="#3C3C3C" variant="h4" my="1rem">Shipping</Typography>
            <Typography color="#3C3C3C" my="1rem">
              Manage all the shipping addresses you want. This way you won't
              have to enter the shipping address manually with every order.
              Select the address you want to get your order delivered.
            </Typography>
            <Divider />
            <Box>
              <AddressList />
              {newAddress.isAddingNewAddress ? (
                <Stack spacing={1} my="1rem">
                  <TextField
                    multiline
                    minRows={4}
                    placeholder="Enter your complete address"
                    value={newAddress.value}
                    onChange={(e) => setNewAddress({ ...newAddress, value: e.target.value })}
                  />
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={() => addAddress(token, newAddress)}>
                      Add
                    </Button>
                    <Button onClick={() => setNewAddress({ isAddingNewAddress: false, value: "" })}>
                      Cancel
                    </Button>
                  </Stack>
                </Stack>
              ) : (
                <Button
                  variant="contained"
                  onClick={() => setNewAddress({ ...newAddress, isAddingNewAddress: true })}
                  sx={{ my: "1rem" }}
                >
                  Add new address
                </Button>
              )}
            </Box>

            <Typography color="#3C3C3C" variant="h4" my="1rem">Payment</Typography>
            <Typography color="#3C3C3C" my="1rem">Payment Method</Typography>
            <Divider />
            <Box my="1rem">
              <Typography>Wallet</Typography>
              <Typography>
                Pay ${getTotalCartValue(items)} of available $
                {localStorage.getItem("balance")}
              </Typography>
            </Box>

            <Button
              startIcon={<CreditCard />}
              variant="contained"
              onClick={() => performCheckout(token, items, addresses)}
            >
              PLACE ORDER
            </Button>
          </Box>
        </Grid>
        <Grid item xs={12} md={3} bgcolor="#E9F5E1">
          <Cart isReadOnly products={products} items={items} />
        </Grid>
      </Grid>
      <Footer />
    </>
  );
};

export default Checkout;