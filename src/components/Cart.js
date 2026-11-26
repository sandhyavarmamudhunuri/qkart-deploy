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
<<<<<<< ours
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

const ItemQuantity = ({ value, handleAdd, handleDelete }) => {
=======
import "./Cart.css";

// Definition of Data Structures used
/**
 * @typedef {Object} Product - Data on product available to buy
 * 
 * @property {string} name - The name or title of the product
 * @property {string} category - The category that the product belongs to
 * @property {number} cost - The price to buy the product
 * @property {number} rating - The aggregate rating of the product (integer out of five)
 * @property {string} image - Contains URL for the product image
 * @property {string} _id - Unique ID for the product
 */

/**
 * @typedef {Object} CartItem -  - Data on product added to cart
 * 
 * @property {string} name - The name or title of the product in cart
 * @property {string} qty - The quantity of product added to cart
 * @property {string} category - The category that the product belongs to
 * @property {number} cost - The price to buy the product
 * @property {number} rating - The aggregate rating of the product (integer out of five)
 * @property {string} image - Contains URL for the product image
 * @property {string} productId - Unique ID for the product
 */

/**
 * Returns the complete data on all products in cartData by searching in productsData
 *
 * @param { Array.<{ productId: String, qty: Number }> } cartData
 *    Array of objects with productId and quantity of products in cart
 * 
 * @param { Array.<Product> } productsData
 *    Array of objects with complete data on all available products
 *
 * @returns { Array.<CartItem> }
 *    Array of objects with complete data on products in cart
 *
 */
export const generateCartItemsFrom = (cartData, productsData) => {
};

/**
 * Get the total value of all products added to the cart
 *
 * @param { Array.<CartItem> } items
 *    Array of objects with complete data on products added to the cart
 *
 * @returns { Number }
 *    Value of all items in the cart
 *
 */
export const getTotalCartValue = (items = []) => {
};


/**
 * Component to display the current quantity for a product and + and - buttons to update product quantity on cart
 * 
 * @param {Number} value
 *    Current quantity of product in cart
 * 
 * @param {Function} handleAdd
 *    Handler function which adds 1 more of a product to cart
 * 
 * @param {Function} handleDelete
 *    Handler function which reduces the quantity of a product in cart by 1
 * 
 * 
 */
const ItemQuantity = ({
  value,
  handleAdd,
  handleDelete,
}) => {
>>>>>>> theirs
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

<<<<<<< ours
const Cart = ({ products, items = [], handleQuantity }) => {
  const history = useHistory();
=======
/**
 * Component to display the Cart view
 * 
 * @param { Array.<Product> } products
 *    Array of objects with complete data of all available products
 * 
 * @param { Array.<Product> } items
 *    Array of objects with complete data on products in cart
 * 
 * @param {Function} handleDelete
 *    Current quantity of product in cart
 * 
 * 
 */
const Cart = ({
  products,
  items = [],
  handleQuantity,
}) => {
>>>>>>> theirs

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
<<<<<<< ours
        <Box padding="1rem" display="flex" justifyContent="space-between" alignItems="center">
          <Box color="#3C3C3C" alignSelf="center">Order total</Box>
          <Box color="#3C3C3C" fontWeight="700" fontSize="1.5rem" alignSelf="center" data-testid="cart-total">
=======
        {/* TODO: CRIO_TASK_MODULE_CART - Display view for each cart item with non-zero quantity */}
        <Box
          padding="1rem"
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box color="#3C3C3C" alignSelf="center">
            Order total
          </Box>
          <Box
            color="#3C3C3C"
            fontWeight="700"
            fontSize="1.5rem"
            alignSelf="center"
            data-testid="cart-total"
          >
>>>>>>> theirs
            ${getTotalCartValue(items)}
          </Box>
        </Box>

<<<<<<< ours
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

        <Box padding="1rem" display="flex" justifyContent="space-between">
          <Button color="primary" variant="contained" startIcon={<ShoppingCart />} onClick={() => history.push("/checkout")}>
            CHECKOUT
=======
        <Box display="flex" justifyContent="flex-end" className="cart-footer">
          <Button
            color="primary"
            variant="contained"
            startIcon={<ShoppingCart />}
            className="checkout-btn"
          >
            Checkout
>>>>>>> theirs
          </Button>
        </Box>
      </Box>
    </>
  );
};

<<<<<<< ours
export default Cart;
=======
export default Cart;
>>>>>>> theirs
