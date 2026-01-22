import React, {useEffect, useState} from 'react'
import api from '../api'

export default function Orders(){
  const [orders, setOrders] = useState([])

  useEffect(()=>{ fetchOrders() }, [])

  async function fetchOrders(){
    try{
      const res = await api.get('/api/orders')
      setOrders(res.data)
    }catch(err){ console.error(err) }
  }

  return (
    <div style={{padding:20}}>
      <h2>Orders</h2>
      {orders.length===0 && <div>No orders</div>}
      {orders.map(o=> (
        <div key={o.id} style={{border:'1px solid #eee',padding:8,margin:8}}>
          <div>Order: {o.id}</div>
          <div>Total: ${o.total}</div>
          <div>Status: {o.status}</div>
          <div>Items:</div>
          <ul>
            {o.items.map((it,idx)=> <li key={idx}>{it.title} - ${it.price}</li>)}
          </ul>
        </div>
      ))}
    </div>
  )
}
