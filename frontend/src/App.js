import React, {useEffect, useState} from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import api from './api'
import Login from './components/Login'
import Register from './components/Register'
import Cart from './components/Cart'
import AdminProducts from './components/AdminProducts'
import Checkout from './components/Checkout'
import Orders from './components/Orders'
import AdminDashboard from './components/AdminDashboard'
import SellerDashboard from './components/SellerDashboard'

function Home(){
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    async function fetchProducts(){
      try{
        const res = await api.get('/api/products')
        setProducts(res.data)
      }catch(e){
        console.error(e)
      }finally{
        setLoading(false)
      }
    }
    fetchProducts()
  },[])

  const addToCart = (p)=>{
    const cart = JSON.parse(localStorage.getItem('cart')||'[]')
    cart.push(p)
    localStorage.setItem('cart', JSON.stringify(cart))
    alert('Added to cart')
  }

  if(loading) return <div>Loading...</div>
  return (
    <div style={{padding:20}}>
      <h1>Mini Ecom</h1>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:20}}>
        {products.map(p => (
          <div key={p.id} style={{border:'1px solid #ddd',padding:12,borderRadius:6}}>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <strong>${p.price}</strong>
            <div style={{marginTop:8}}>
              <button onClick={()=>addToCart(p)}>Add to cart</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function App(){
  return (
    <BrowserRouter>
      <nav style={{padding:10,borderBottom:'1px solid #ddd'}}>
        <Link to="/" style={{marginRight:10}}>Home</Link>
        <Link to="/login" style={{marginRight:10}}>Login</Link>
        <Link to="/register" style={{marginRight:10}}>Register</Link>
        <Link to="/cart" style={{marginRight:10}}>Cart</Link>
        <Link to="/admin" style={{marginRight:10}}>Admin</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/cart" element={<Cart/>} />
        <Route path="/admin" element={<AdminDashboard/>} />
        <Route path="/admin/products" element={<AdminProducts/>} />
        <Route path="/seller" element={<SellerDashboard/>} />
        <Route path="/checkout" element={<Checkout/>} />
        <Route path="/orders" element={<Orders/>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
