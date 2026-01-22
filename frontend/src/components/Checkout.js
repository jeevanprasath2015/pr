import React from 'react'
import api from '../api'
import {useNavigate} from 'react-router-dom'

export default function Checkout(){
  const nav = useNavigate()
  const items = JSON.parse(localStorage.getItem('cart')||'[]')
  const total = items.reduce((s,i)=>s+(parseFloat(i.price)||0),0)

  async function submit(){
    try{
      const res = await api.post('/api/orders', {items, total})
      localStorage.removeItem('cart')
      alert('Order placed: ' + res.data.id)
      nav('/orders')
    }catch(err){
      alert(err.response?.data?.error || 'Failed to place order')
    }
  }

  if(items.length===0) return <div style={{padding:20}}>Cart is empty</div>
  return (
    <div style={{padding:20}}>
      <h2>Checkout</h2>
      {items.map((it,idx)=> (
        <div key={idx} style={{padding:8,border:'1px solid #eee',margin:8}}>
          <div>{it.title} - ${it.price}</div>
        </div>
      ))}
      <div style={{marginTop:12}}>Total: ${total.toFixed(2)}</div>
      <div style={{marginTop:12}}>
        <button onClick={submit}>Place order</button>
      </div>
    </div>
  )
}
