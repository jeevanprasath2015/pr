import React, {useEffect, useState} from 'react'
import api from '../api'

export default function AdminProducts(){
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({title:'', price:'' , description:''})

  useEffect(()=>{ fetchList() }, [])

  async function fetchList(){
    try{
      const res = await api.get('/api/products')
      setProducts(res.data)
    }catch(e){ console.error(e) }
  }

  async function submit(e){
    e.preventDefault()
    try{
      await api.post('/api/products', {title:form.title, price: form.price, description: form.description})
      setForm({title:'',price:'',description:''})
      fetchList()
    }catch(err){ alert(err.response?.data?.error || 'Failed') }
  }

  async function remove(id){
    if(!confirm('Delete product?')) return
    try{
      await api.delete(`/api/products/${id}`)
      fetchList()
    }catch(err){ alert(err.response?.data?.error || 'Failed') }
  }

  return (
    <div style={{padding:20}}>
      <h2>Admin - Products</h2>
      <form onSubmit={submit} style={{marginBottom:12}}>
        <div>
          <input placeholder="title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
        </div>
        <div>
          <input placeholder="price" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
        </div>
        <div>
          <input placeholder="description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
        </div>
        <button type="submit">Create</button>
      </form>

      <div>
        {products.map(p => (
          <div key={p.id} style={{border:'1px solid #ddd',padding:8,margin:8}}>
            <div style={{display:'flex',justifyContent:'space-between'}}>
              <div>
                <strong>{p.title}</strong>
                <div>${p.price}</div>
              </div>
              <div>
                <button onClick={()=>remove(p.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
