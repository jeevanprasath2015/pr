import React, {useState, useEffect} from 'react'

export default function Cart(){
  const [items, setItems] = useState([])

  useEffect(()=>{
    setItems(JSON.parse(localStorage.getItem('cart')||'[]'))
  },[])

  const remove = (idx)=>{
    const next = items.slice()
    next.splice(idx,1)
    setItems(next)
    localStorage.setItem('cart', JSON.stringify(next))
  }

  const total = items.reduce((s,i)=>s+(parseFloat(i.price)||0),0)

  return (
    <div style={{padding:20}}>
      <h2>Cart</h2>
      {items.length===0 && <div>No items</div>}
      {items.map((it,idx)=> (
        <div key={idx} style={{border:'1px solid #eee',padding:8,margin:8}}>
          <div style={{display:'flex',justifyContent:'space-between'}}>
            <div>
              <strong>{it.title}</strong>
              <div>${it.price}</div>
            </div>
            <div>
              <button onClick={()=>remove(idx)}>Remove</button>
            </div>
          </div>
        </div>
      ))}
      <div style={{marginTop:12}}>
        <strong>Total: ${total.toFixed(2)}</strong>
      </div>
    </div>
  )
}
