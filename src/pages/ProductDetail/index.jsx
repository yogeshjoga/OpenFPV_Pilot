import { useState } from 'react'
import { MessageCircle, ArrowLeft, ChevronRight } from 'lucide-react'
import { useParams, Link } from 'react-router-dom'
import PageWrapper from '@components/layout/PageWrapper'
import { getProductById } from '@data/products'
import { formatPrice } from '@lib/utils'
import { trackEvent } from '@lib/analytics'
import { whatsappHref } from '@config/constants'

import styles from './ProductDetail.module.css'

/** The message that is ready in WhatsApp when a customer presses the button. */
function orderMessage({ name, price, inStock }, quantity) {
  return inStock
    ? `Hello EGIRE Robotics, I would like to buy: ${name}, quantity ${quantity}, ${formatPrice(price)} each.`
    : `Hello EGIRE Robotics, when will the ${name} be available again?`
}

export default function ProductDetail() {
  const { id } = useParams()
  const product = getProductById(id)

  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)

  if (!product) {
    return (
      <PageWrapper>
        <div className={styles.page}>
           <div className={styles.notFound}>
             <h1>Product Not Found</h1>
             <p>The product you are looking for does not exist.</p>
             <Link to="/shop" className={styles.backBtn}><ArrowLeft size={16} aria-hidden="true" /> Back to Shop</Link>
           </div>
        </div>
      </PageWrapper>
    )
  }

  const { name, /* category, */ price, originalPrice, inStock,
    description, specs, aboutThisItem, thumbnail, images, picture3d } = product

  const galleryImages = images && images.length > 0 ? images : [thumbnail]

  return (
    <PageWrapper>
      <div className={styles.page}>
        <div className="container">
          <nav className={styles.breadcrumb}>
            <Link to="/">Home</Link> <span><ChevronRight size={14} aria-hidden="true" /></span>
            <Link to="/shop">Shop</Link> <span><ChevronRight size={14} aria-hidden="true" /></span>
            <span>{name}</span>
          </nav>

          <div className={styles.topSection}>
            {/* Left: Image Gallery */}
            <div className={styles.imageGallery}>
              <div className={styles.mainImageContainer}>
                <img src={galleryImages[activeImage]} alt={name} className={styles.mainImg} />
              </div>
              <div className={styles.thumbnailRow}>
                {galleryImages.map((img, i) => (
                  <button 
                    key={i} 
                    className={`${styles.thumbBtn} ${activeImage === i ? styles.activeThumb : ''}`}
                    onMouseEnter={() => setActiveImage(i)}
                  >
                    <img src={img} alt={`Thumbnail ${i}`} className={styles.thumbImg} />
                  </button>
                ))}
              </div>
              {picture3d && <p className={styles.pictureNote}>3D picture. The real part may look a little different.</p>}
            </div>

            {/* Center: Product Details */}
            <div className={styles.productDetails}>
              <h1 className={styles.title}>{name}</h1>
              <hr className={styles.divider} />
              
              <div className={styles.priceRow}>
                <span className={styles.discountPrice}>{formatPrice(price)}</span>
                {originalPrice && <span className={styles.originalPrice}>M.R.P: {formatPrice(originalPrice)}</span>}
              </div>

              <div className={styles.descriptionBlock}>
                <p>{description}</p>
              </div>

              {aboutThisItem && aboutThisItem.length > 0 && (
                <div className={styles.aboutSection}>
                  <h3>About this item</h3>
                  <ul>
                    {aboutThisItem.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right: Buy Box */}
            <div className={styles.buyBox}>
              <p className={styles.buyPrice}>{formatPrice(price)}</p>
              {inStock ? (
                <h4 className={styles.inStock}>In Stock</h4>
              ) : (
                <h4 className={styles.outOfStock}>Currently unavailable.</h4>
              )}

              {inStock && (
                <div className={styles.quantity}>
                  <label htmlFor="quantity">Quantity: </label>
                  <select id="quantity" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              )}

              <a
                className={styles.buyNowBtn}
                href={whatsappHref(orderMessage(product, quantity))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('shop_whatsapp_click', { target: id })}
              >
                <MessageCircle size={18} aria-hidden="true" /> {inStock ? 'Buy Now' : 'Ask on WhatsApp'}
              </a>
              <p className={styles.orderNote}>
                {inStock ? 'Opens WhatsApp. Our team confirms the price and the delivery date with you.' : 'Opens WhatsApp. Our team tells you when it is back.'}
              </p>
            </div>
          </div>

          <hr className={styles.sectionDivider} />

          {/* Specifications */}
          <div className={styles.bottomSection}>
             <div className={styles.specsSection}>
               <h2>Product Specifications</h2>
               <table className={styles.specsTable}>
                 <tbody>
                   {specs && Object.entries(specs).map(([k, v]) => (
                     <tr key={k}>
                       <th>{k}</th>
                       <td>{v}</td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
