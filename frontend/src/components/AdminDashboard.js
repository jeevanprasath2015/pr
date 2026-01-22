import React, {useEffect, useState} from 'react'
import api from '../api'

export default function AdminDashboard(){
  const [stats, setStats] = useState({users:0, products:0, orders:0})

  useEffect(()=>{ fetchStats() }, [])

  async function fetchStats(){
    try{
      const [uRes, pRes, oRes] = await Promise.all([
        api.get('/api/users'),
        api.get('/api/products'),
        api.get('/api/orders')
      ])
      setStats({users: uRes.data.length, products: pRes.data.length, orders: oRes.data.length})
    }catch(err){ console.error(err) }
  }

  return (
    <div style={{padding:20}}>
      <h2>Admin Dashboard</h2>
      <div>Users: {stats.users}</div>
      <div>Products: {stats.products}</div>
      <div>Orders: {stats.orders}</div>
      <div style={{marginTop:12}}>
        <a href="/admin/products">Manage Products</a>
      </div>
    </div>
  )
}
