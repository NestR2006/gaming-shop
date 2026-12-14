import { Route, Routes, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import './App.css'

import MainPage from './components/pages/MainPage'
import ItemsList from './components/pages/ItemsList'
import AuthPage from './components/pages/authPage'
import Cart from './components/pages/Cart'
import ProfilePage from './components/pages/ProfilePage'
import Cabinet from './components/pages/Cabinet'
import type { CartItemProps } from './types'
import MakeAnOrderPage from './components/pages/MakeAnOrderPage'
import { useQuery } from '@tanstack/react-query'
import OrdersHistory from './components/pages/OrdersHistory'
import AdminPage from './components/pages/AdminPage'
import AdminItems from './components/pages/AdminItems'
import AdminUsers from './components/pages/AdminUsers'
import AdminOrders from './components/pages/AdminOrders'

function App() {
  const navigate = useNavigate();

  const [cart, setCart] = useState<CartItemProps[]>([]);

  const addToCartHandler = async (item: CartItemProps) => {
    const exists = cart.some((cartItem) => cartItem.itemName === item.itemName);

    const newCart = exists
      ? cart.map((cartItem) =>
        cartItem.itemName === item.itemName
          ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
          : cartItem
      )
      : [...cart, item];

    setCart(newCart);

    const body = {
      items: newCart.map((cartItem) => ({
        itemName: cartItem.itemName,
        imageLink: cartItem.imageLink,
        quantity: cartItem.quantity,
        price: cartItem.price,
      })),
    };

    await fetch("/shop/save-cart", {
      credentials: "include",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  };

  const userLigonFailureHandler = (returnTo: string) => {
    navigate(`/auth?returnTo=${encodeURIComponent(returnTo)}`);
  }

  const makeAnOrderHandler = (cartItems: CartItemProps[]) => {
    setCart(cartItems);
    navigate("/checkout");
  }

  useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const response = await fetch("/shop/get-cart", {
        method: "GET",
        credentials: "include",
      })

      if (response.ok) {
        const buf = await response.json();
        setCart(buf.cart);
      }
    }
  })

  const onSuccessOrderHandler = async () => {
    setCart([]);
    navigate("/keyboards");

    const emptyCart: CartItemProps[] = []

    const body = {
      items: emptyCart.map((cartItem) => ({
        itemName: cartItem.itemName,
        imageLink: cartItem.imageLink,
        quantity: cartItem.quantity,
        price: cartItem.price,
      })),
    };

    await fetch("/shop/save-cart", {
      credentials: "include",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  }

  return (
    <Routes>
      <Route path='/' element={<MainPage />}>
        <Route path='' element={<ItemsList itemType='keyboards' onAddToCart={addToCartHandler} />} />
        <Route path='keyboards' element={<ItemsList itemType='keyboards' onAddToCart={addToCartHandler} />} />
        <Route path='headsets' element={<ItemsList itemType='headsets' onAddToCart={addToCartHandler} />} />
        <Route path='mices' element={<ItemsList itemType='mices' onAddToCart={addToCartHandler} />} />
        <Route path='mats' element={<ItemsList itemType='mats' onAddToCart={addToCartHandler} />} />
        <Route path='cart' element={<Cart cart={cart} onMakeAnOrder={makeAnOrderHandler} />} />
        <Route path='profile' element={<ProfilePage />}>
          <Route path='cabinet' element={<Cabinet onUserIsNotLoggined={userLigonFailureHandler} />} />
          <Route path='orders' element={<OrdersHistory />} />
        </Route>
        <Route path='checkout' element={<MakeAnOrderPage cartItems={cart} onSuccess={onSuccessOrderHandler} />} />
      </Route>
      <Route path='/auth' element={<AuthPage />} />
      <Route path='/admin-panel' element={<AdminPage onUserIsNotLoggined={userLigonFailureHandler} />}>
        <Route path='users' element={<AdminUsers
          onUserIsNotLoggined={userLigonFailureHandler}
          onUserHasNoPermission={() => {
            navigate("/keyboards")
          }} />} />
        <Route path='items' element={<AdminItems
          onUserIsNotLoggined={userLigonFailureHandler}
          onUserHasNoPermission={() => {
            navigate("/keyboards")
          }} />} />
        <Route path='orders' element={<AdminOrders
          onUserIsNotLoggined={userLigonFailureHandler}
          onUserHasNoPermission={() => {
            navigate("/keyboards")
          }} />} />
      </Route>
    </Routes>
  )
}

export default App
