import {
  AddOutlined,
  RemoveOutlined,
  ShoppingCart,
  ShoppingCartOutlined,
} from "@mui/icons-material";
import { Button, IconButton, Stack } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import { useHistory } from "react-router-dom";
import "./Cart.css";

export const generateCartItemsFrom = (cartData, productsData) => {
  if (!cartData || !productsData) return [];
  const cartItems = [];
  cartData.forEach((cartItem) => {
    const product = productsData.find((p) => p._id === cartItem.productId);
    if (product) {
      cartItems.push({ ...product, qty: cartItem.qty, productId: product._id });
    }
  });
  return cartItems;
};

export const getTotalCartValue = (items = []) => {
  let total = 0;
  items.forEach((item) => {
    total += item.cost * item.qty;
  });
  return total;
};

export const getTotalItems = (items = []) => {
  let total = 0;
  items.forEach((item) => {
    total += item.qty;
  });
  return total;
};

const ItemQuantity = ({ value, handleAdd, handleDelete, isReadOnly }) => {
  if (isReadOnly) {
    return (
      <Box padding="0.5rem" data-testid="item-qty">
        Qty: {value}
      </Box>
    );
  }
  return (
    <Stack direction="row" alignItems="center">
      <IconButton size="small" color="primary" onClick={handleDelete}>
        <RemoveOutlined />
      </IconButton>
      <Box padding="0.5rem" data-testid="item-qty">
        {value}
      </Box>
      <IconButton size="small" color="primary" onClick={handleAdd}>
        <AddOutlined />
      </IconButton>
    </Stack>
  );
};

const Cart = ({ products, items = [], handleQuantity, isReadOnly = false }) => {
  const history = useHistory();

  if (!items.length) {
    return (
      <Box className="cart empty">
        <ShoppingCartOutlined className="empty-cart-icon" />
        <Box color="#aaa" textAlign="center">
          Cart is empty. Add more items to the cart to checkout.
        </Box>
      </Box>
    );
  }

  return (
    <>
      <Box className="cart">
        <Box padding="1rem" display="flex" justifyContent="space-between" alignItems="center">
          <Box color="#3C3C3C" alignSelf="center">Order total</Box>
          <Box color="#3C3C3C" fontWeight="700" fontSize="1.5rem" alignSelf="center" data-testid="cart-total">
            ${getTotalCartValue(items)}
          </Box>
        </Box>

        <Box>
          {items.map((item) => (
            <Box key={item.productId} display="flex" alignItems="flex-start" justifyContent="space-between" padding="1rem">
              <Box display="flex" alignItems="flex-start" padding="0 1rem">
                <img src={item.image} alt={item.name} width="50px" height="50px" style={{ objectFit: "cover", borderRadius: "8px" }} />
                <Box padding="0 1rem">
                  <Box color="#3C3C3C">{item.name}</Box>
                  <Box color="#3C3C3C" fontWeight="700">${item.cost}</Box>
                </Box>
              </Box>
              <ItemQuantity
                value={item.qty}
                isReadOnly={isReadOnly}
                handleAdd={async () => {
                  await handleQuantity(item.productId, item.qty + 1);
                }}
                handleDelete={async () => {
                  await handleQuantity(item.productId, item.qty - 1);
                }}
              />
            </Box>
          ))}
        </Box>

        {!isReadOnly && (
          <Box display="flex" justifyContent="flex-end" className="cart-footer">
            <Button
              color="primary"
              variant="contained"
              startIcon={<ShoppingCart />}
              className="checkout-btn"
              onClick={() => history.push("/checkout")}
            >
              Checkout
            </Button>
          </Box>
        )}
      </Box>
    </>
  );
};

export default Cart;