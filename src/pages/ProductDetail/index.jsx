import { useState } from 'react'
import { Lock, ArrowLeft, ChevronRight } from 'lucide-react'
import { useParams, Link } from 'react-router-dom'
import PageWrapper from '@components/layout/PageWrapper'
import { getProductById } from '@data/products'
import { formatPrice } from '@lib/utils'

import styles from './ProductDetail.module.css'
import StarRating from '@components/ui/StarRating'

export default function ProductDetail() {
  const { id } = useParams()
  const product = getProductById(id)

  const [activeImage, setActiveImage] = useState(0)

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

  const { name, /* category, */ price, originalPrice, rating, reviews, inStock,
    description, specs, aboutThisItem, reviewsList, thumbnail, images, picture3d } = product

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
              <div className={styles.ratingRow}>
                <StarRating value={rating} size={20} />
                <span className={styles.ratingVal}>{rating.toFixed(1)}</span>
                <span className={styles.reviewCount}>{reviews} ratings</span>
              </div>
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
              <p className={styles.deliveryInfo}><strong>Delivery</strong> Thursday, Nov 14</p>
              
              {inStock ? (
                <h4 className={styles.inStock}>In Stock</h4>
              ) : (
                <h4 className={styles.outOfStock}>Currently unavailable.</h4>
              )}

              <div className={styles.quantity}>
                <label>Quantity: </label>
                <select defaultValue="1">
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>


              <button className={styles.buyNowBtn} disabled={!inStock}>
                Buy Now
              </button>

              <div className={styles.secureBox}>
                <span className={styles.secureNote}><Lock size={14} /> Secure transaction</span>
                <div className={styles.shipsFrom}>Ships from: <span>EGIREROBOTICS</span></div>
                <div className={styles.soldBy}>Sold by: <span>EGIREROBOTICS</span></div>
              </div>
            </div>
          </div>

          <hr className={styles.sectionDivider} />

          {/* Bottom layout: Left specs, Right Reviews */}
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

             <div className={styles.reviewsSection}>
               <h2>Customer Reviews</h2>
               <div className={styles.reviewsSummary}>
                  <div className={styles.starsSummary}><StarRating value={rating} size={20} /> {rating} out of 5</div>
                  <p>{reviews} global ratings</p>
               </div>
               
               <div className={styles.reviewList}>
                 {reviewsList && reviewsList.length > 0 ? (
                   reviewsList.map(review => (
                     <div key={review.id} className={styles.reviewItem}>
                       <div className={styles.reviewerProf}>
                         <div className={styles.avatar}>{review.user.charAt(0)}</div>
                         <span>{review.user}</span>
                       </div>
                       <div className={styles.revTitleRow}>
                          <StarRating value={review.rating} size={16} />
                          <span className={styles.revTitle}>{review.title}</span>
                       </div>
                       <p className={styles.revDate}>Reviewed on {review.date}</p>
                       <p className={styles.revComment}>{review.comment}</p>
                     </div>
                   ))
                 ) : (
                   <p>No reviews yet. Be the first to review!</p>
                 )}
               </div>
             </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
