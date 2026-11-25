import { Search, SentimentDissatisfied, AddShoppingCartOutlined } from "@mui/icons-material";
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  CircularProgress,
  Grid,
  InputAdornment,
  Rating,
  TextField,
  Typography,
} from "@mui/material";
import { Box } from "@mui/system";
import axios from "axios";
import { useSnackbar } from "notistack";
import React, { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { config } from "../App";
import Cart, { generateCartItemsFrom } from "./Cart";
import Footer from "./Footer";
import Header from "./Header";
import "./Products.css";

const ProductCard = ({ product, handleAddToCart }) => {
  return (
    <Card className="card">
      <CardMedia component="img" image={product.image} alt={product.name} />
      <CardContent>
        <Typography>{product.name}</Typography>
        <Typography fontWeight="700">${product.cost}</Typography>
        <Rating name="read-only" value={product.rating} readOnly />
      </CardContent>
      <CardActions className="card-actions">
        <Button className="card-button" variant="contained" fullWidth startIcon={<AddShoppingCartOutlined />} onClick={() => handleAddToCart(product)}>
          ADD TO CART
        </Button>
      </CardActions>
    </Card>
  );
};

const Products = () => {
  const { enqueueSnackbar } = useSnackbar();
  const history = useHistory();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchKey, setSearchKey] = useState("");
  const [debounceTimeout, setDebounceTimeout] = useState(null);
  const [cartItems, setCartItems] = useState([]);

  const token = localStorage.getItem("token");

  const performAPICall = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${config.endpoint}/products`);
      setProducts(response.data);
    } catch (error) {
      enqueueSnackbar("Something went wrong. Check that the backend is running and reachable", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async (text) => {
    try {
      const response = await axios.get(`${config.endpoint}/products/search?value=${text}`);
      setProducts(response.data);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        setProducts([]);
      } else {
        enqueueSnackbar("Something went wrong. Check that the backend is running and reachable", { variant: "error" });
      }
    }
  };

  const debounceSearch = (event, debounceTimeout) => {
    const value = event.target.value;
    setSearchKey(value);
    if (debounceTimeout) clearTimeout(debounceTimeout);
    const timeout = setTimeout(() => { performSearch(value); }, 500);
    setDebounceTimeout(timeout);
  };

  const fetchCart = async (token) => {
    if (!token) return;
    try {
      const response = await axios.get(`${config.endpoint}/cart`, { headers: { Authorization: `Bearer ${token}` } });
      return response.data;
    } catch (e) {
      if (e.response && e.response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("balance");
        history.push("/login");
      }
      enqueueSnackbar("Could not fetch cart details. Check that the backend is running and reachable", { variant: "error" });
      return null;
    }
  };

  const isItemInCart = (items, productId) => {
    return items.find((item) => item.productId === productId);
  };

  const addToCart = async (token, items, products, productId, qty, options = { preventDuplicate: false }) => {
    if (!token) {
      enqueueSnackbar("Login to add an item to the Cart", { variant: "warning" });
      return;
    }
    if (options.preventDuplicate && isItemInCart(items, productId)) {
      enqueueSnackbar("Item already in cart. Use the cart sidebar to update quantity or remove item.", { variant: "warning" });
      return;
    }
    try {
      const response = await axios.post(`${config.endpoint}/cart`, { productId, qty }, { headers: { Authorization: `Bearer ${token}` } });
      setCartItems(generateCartItemsFrom(response.data, products));
    } catch (e) {
      if (e.response && e.response.status === 401) {
        enqueueSnackbar("Login to add an item to the Cart", { variant: "warning" });
      } else {
        enqueueSnackbar("Could not add item to cart. Check that the backend is running and reachable", { variant: "error" });
      }
    }
  };

  const handleQuantity = async (productId, qty) => {
    try {
      const response = await axios.post(`${config.endpoint}/cart`, { productId, qty }, { headers: { Authorization: `Bearer ${token}` } });
      setCartItems(generateCartItemsFrom(response.data, products));
    } catch (e) {
      enqueueSnackbar("Could not update cart. Check that the backend is running and reachable", { variant: "error" });
    }
  };

  const handleAddToCart = (product) => {
    addToCart(token, cartItems, products, product._id, 1, { preventDuplicate: true });
  };

  useEffect(() => {
    performAPICall();
  }, []);

  useEffect(() => {
    const onLoad = async () => {
      const productsData = await axios.get(`${config.endpoint}/products`).then(r => r.data).catch(() => []);
      const cartData = await fetchCart(token);
      if (cartData && productsData.length) {
        setCartItems(generateCartItemsFrom(cartData, productsData));
      }
    };
    onLoad();
  }, []);

  return (
    <div>
      <Header>
        <TextField className="search-desktop" size="small" InputProps={{ endAdornment: (<InputAdornment position="end"><Search color="primary" /></InputAdornment>) }} placeholder="Search for items/categories" name="search" value={searchKey} onChange={(e) => debounceSearch(e, debounceTimeout)} />
      </Header>
      <TextField className="search-mobile" size="small" fullWidth InputProps={{ endAdornment: (<InputAdornment position="end"><Search color="primary" /></InputAdornment>) }} placeholder="Search for items/categories" name="search" value={searchKey} onChange={(e) => debounceSearch(e, debounceTimeout)} />
      <Grid container>
        <Grid item className="product-grid">
          <Box className="hero"><p className="hero-heading">India’s <span className="hero-highlight">FASTEST DELIVERY</span> to your door step</p></Box>
        </Grid>
      </Grid>
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh"><CircularProgress /><h4>Loading Products...</h4></Box>
      ) : (
        <Grid container>
          <Grid item xs={12} md={9}>
            <Grid container spacing={2} sx={{ padding: 2 }}>
              {products.length === 0 ? (
                <Box display="flex" flexDirection="column" alignItems="center" width="100%" mt={4}><SentimentDissatisfied sx={{ fontSize: 60 }} /><h4>No products found</h4></Box>
              ) : (
                products.map((product) => (
                  <Grid item xs={6} md={3} key={product._id}>
                    <ProductCard product={product} handleAddToCart={handleAddToCart} />
                  </Grid>
                ))
              )}
            </Grid>
          </Grid>
          <Grid item xs={12} md={3} sx={{ backgroundColor: "#E9F5E1" }}>
            <Cart products={products} items={cartItems} handleQuantity={handleQuantity} />
          </Grid>
        </Grid>
      )}
      <Footer />
    </div>
  );
};

export default Products;