import { useId } from 'react';
import { useLanguage } from '../context/languageStore';

function isLightHex(hex) {
  const clean = (hex || '#181818').replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  return luma > 155;
}

const MOCKUP_PHOTOS = {
  crewneck: {
    'black-front': '/mockups/crewneck/black-front.webp',
    'black-back': '/mockups/crewneck/black-back.webp',
    'brown-front': '/mockups/crewneck/brown-front.webp',
    'brown-back': '/mockups/crewneck/brown-back.webp',
    'charcoal-front': '/mockups/crewneck/charcoal-front.webp',
    'charcoal-back': '/mockups/crewneck/charcoal-back.webp',
    'beige-front': '/mockups/crewneck/beige-front.webp',
    'beige-back': '/mockups/crewneck/beige-back.webp',
    'offwhite-front': '/mockups/crewneck/offwhite-front.webp',
    'offwhite-back': '/mockups/crewneck/offwhite-back.webp',
    'lightgray-front': '/mockups/crewneck/lightgray-front.webp',
    'lightgray-back': '/mockups/crewneck/lightgray-back.webp',
    'navy-front': '/mockups/crewneck/navy-front.webp',
    'navy-back': '/mockups/crewneck/navy-back.webp',
    'olive-front': '/mockups/crewneck/olive-front.webp',
    'olive-back': '/mockups/crewneck/olive-back.webp',
    'plum-front': '/mockups/crewneck/plum-front.webp',
    'plum-back': '/mockups/crewneck/plum-back.webp',
    'emerald-front': '/mockups/crewneck/emerald-front.webp',
    'emerald-back': '/mockups/crewneck/emerald-back.webp',
    'slate-front': '/mockups/crewneck/slate-front.webp',
    'slate-back': '/mockups/crewneck/slate-back.webp',
    'petrol-front': '/mockups/crewneck/petrol-front.webp',
    'petrol-back': '/mockups/crewneck/petrol-back.webp',
    'pink-front': '/mockups/crewneck/pink-front.webp',
    'pink-back': '/mockups/crewneck/pink-back.webp',
    'purple-front': '/mockups/crewneck/purple-front.webp',
    'purple-back': '/mockups/crewneck/purple-back.webp',
    'mocha-front': '/mockups/crewneck/mocha-front.webp',
    'mocha-back': '/mockups/crewneck/mocha-back.webp',
  },
  oversize: {
    'black-front': '/mockups/oversize/black-front.webp',
    'black-back': '/mockups/oversize/black-back.webp',
    'brown-front': '/mockups/oversize/brown-front.webp',
    'brown-back': '/mockups/oversize/brown-back.webp',
    'charcoal-front': '/mockups/oversize/charcoal-front.webp',
    'charcoal-back': '/mockups/oversize/charcoal-back.webp',
    'beige-front': '/mockups/oversize/beige-front.webp',
    'beige-back': '/mockups/oversize/beige-back.webp',
    'offwhite-front': '/mockups/oversize/offwhite-front.webp',
    'offwhite-back': '/mockups/oversize/offwhite-back.webp',
    'white-front': '/mockups/oversize/white-front.webp',
    'white-back': '/mockups/oversize/white-back.webp',
    'lightgray-front': '/mockups/oversize/lightgray-front.webp',
    'lightgray-back': '/mockups/oversize/lightgray-back.webp',
    'navy-front': '/mockups/oversize/navy-front.webp',
    'navy-back': '/mockups/oversize/navy-back.webp',
    'olive-front': '/mockups/oversize/olive-front.webp',
    'olive-back': '/mockups/oversize/olive-back.webp',
    'plum-front': '/mockups/oversize/plum-front.webp',
    'plum-back': '/mockups/oversize/plum-back.webp',
    'petrol-front': '/mockups/oversize/petrol-front.webp',
    'petrol-back': '/mockups/oversize/petrol-back.webp',
    'royal-front': '/mockups/oversize/royal-front.webp',
    'royal-back': '/mockups/oversize/royal-back.webp',
    'purple-front': '/mockups/oversize/purple-front.webp',
    'purple-back': '/mockups/oversize/purple-back.webp',
    'fuchsia-front': '/mockups/oversize/fuchsia-front.webp',
    'fuchsia-back': '/mockups/oversize/fuchsia-back.webp',
    'pink-front': '/mockups/oversize/pink-front.webp',
    'pink-back': '/mockups/oversize/pink-back.webp',
    'sage-front': '/mockups/oversize/sage-front.webp',
    'sage-back': '/mockups/oversize/sage-back.webp',
    'mocha-front': '/mockups/oversize/mocha-front.webp',
    'mocha-back': '/mockups/oversize/mocha-back.webp',
  },
  regular: {
    'black-front': '/mockups/regular/black-front.webp',
    'black-back': '/mockups/regular/black-back.webp',
    'brown-front': '/mockups/regular/brown-front.webp',
    'brown-back': '/mockups/regular/brown-back.webp',
    'charcoal-front': '/mockups/regular/charcoal-front.webp',
    'charcoal-back': '/mockups/regular/charcoal-back.webp',
    'beige-front': '/mockups/regular/beige-front.webp',
    'beige-back': '/mockups/regular/beige-back.webp',
    'offwhite-front': '/mockups/regular/offwhite-front.webp',
    'offwhite-back': '/mockups/regular/offwhite-back.webp',
    'white-front': '/mockups/regular/white-front.webp',
    'white-back': '/mockups/regular/white-back.webp',
    'lightgray-front': '/mockups/regular/lightgray-front.webp',
    'lightgray-back': '/mockups/regular/lightgray-back.webp',
    'navy-front': '/mockups/regular/navy-front.webp',
    'navy-back': '/mockups/regular/navy-back.webp',
    'olive-front': '/mockups/regular/olive-front.webp',
    'olive-back': '/mockups/regular/olive-back.webp',
    'plum-front': '/mockups/regular/plum-front.webp',
    'plum-back': '/mockups/regular/plum-back.webp',
    'petrol-front': '/mockups/regular/petrol-front.webp',
    'petrol-back': '/mockups/regular/petrol-back.webp',
    'royal-front': '/mockups/regular/royal-front.webp',
    'royal-back': '/mockups/regular/royal-back.webp',
    'purple-front': '/mockups/regular/purple-front.webp',
    'purple-back': '/mockups/regular/purple-back.webp',
    'fuchsia-front': '/mockups/regular/fuchsia-front.webp',
    'fuchsia-back': '/mockups/regular/fuchsia-back.webp',
    'pink-front': '/mockups/regular/pink-front.webp',
    'pink-back': '/mockups/regular/pink-back.webp',
    'sage-front': '/mockups/regular/sage-front.webp',
    'sage-back': '/mockups/regular/sage-back.webp',
    'mocha-front': '/mockups/regular/mocha-front.webp',
    'mocha-back': '/mockups/regular/mocha-back.webp',
  },
  stonewashed: {
    'wash-black-front': '/mockups/stonewashed/wash-black-front.webp',
    'wash-black-back': '/mockups/stonewashed/wash-black-back.webp',
    'wash-blue-front': '/mockups/stonewashed/wash-blue-front.webp',
    'wash-blue-back': '/mockups/stonewashed/wash-blue-back.webp',
    'wash-green-front': '/mockups/stonewashed/wash-green-front.webp',
    'wash-green-back': '/mockups/stonewashed/wash-green-back.webp',
    'charcoal-front': '/mockups/stonewashed/charcoal-front.webp',
    'charcoal-back': '/mockups/stonewashed/charcoal-back.webp',
    'lightgray-front': '/mockups/stonewashed/lightgray-front.webp',
    'lightgray-back': '/mockups/stonewashed/lightgray-back.webp',
  },
  halfzip: {
    'emerald-front': '/mockups/halfzip/emerald-front.webp',
    'emerald-back': '/mockups/halfzip/emerald-back.webp',
    'petrol-front': '/mockups/halfzip/petrol-front.webp',
    'petrol-back': '/mockups/halfzip/petrol-back.webp',
    'havana-front': '/mockups/halfzip/havana-front.webp',
    'havana-back': '/mockups/halfzip/havana-back.webp',
    'black-front': '/mockups/halfzip/black-front.webp',
    'black-back': '/mockups/halfzip/black-back.webp',
    'offwhite-front': '/mockups/halfzip/offwhite-front.webp',
    'offwhite-back': '/mockups/halfzip/offwhite-back.webp',
    'charcoal-front': '/mockups/halfzip/charcoal-front.webp',
    'charcoal-back': '/mockups/halfzip/charcoal-back.webp',
  },
  wideleg: {
    'black-front': '/mockups/wideleg/black-front.webp',
    'black-back': '/mockups/wideleg/black-back.webp',
    'chanieh-front': '/mockups/wideleg/chanieh-front.webp',
    'chanieh-back': '/mockups/wideleg/chanieh-back.webp',
  },
};

function resolvePhotoUrl(garmentId, garmentType, colorId, view) {
  if (!colorId) return null;
  let folder = 'regular';
  if (garmentId === 'stonewashed' || garmentType === 'stonewashed') folder = 'stonewashed';
  else if (garmentId === 'halfzip' || garmentType === 'halfzip') folder = 'halfzip';
  else if (garmentId === 'wideleg' || garmentType === 'wideleg') folder = 'wideleg';
  else if (garmentId === 'crewneck' || garmentType === 'crewneck') folder = 'crewneck';
  else if (garmentId === 'oversize') folder = 'oversize';
  else if (garmentId === 'classic' || garmentId === 'regular') folder = 'regular';
  return MOCKUP_PHOTOS[folder]?.[`${colorId}-${view}`] || null;
}

/**
 * محرك موك أب تفاعلي بدقة استوديو للملابس (هودي أوفر سايز / محجّر / كرونيك)
 * يدعم الوجه الأمامي والخلفي، تغيير الألوان الفوري، نسيج المحجّر، ومنطقة معاينة التصميم
 */
export default function GarmentMockup({
  garmentType = 'hoodie', // 'hoodie' | 'stonewashed' | 'crewneck'
  garmentId = null,
  colorId = null,
  colorHex = '#181818',
  view = 'front', // 'front' | 'back'
  placement = 'center-chest', // 'left-chest' | 'center-chest' | 'full-back' | 'front-back'
  uploadedImage = null,
  printImage = null,
  frontPrintImage = null,
  frontPrintIsBrandLogo = false,
  frontLogoPos = 'center', // 'center' | 'side'
  backPrintImage = null,
  artworkFilter = 'none',
  artworkScale = 100,
  artworkOffsetX = 0,
  artworkOffsetY = 0,
  ideaText = '',
  vibe = '',
  showGuide = true,
  compact = false,
  flatSurface = false,
  maxWidth = null,
}) {
  const uid = useId().replace(/:/g, '');
  const { lang } = useLanguage();
  const light = isLightHex(colorHex);
  const strokeColor = light ? 'rgba(20, 18, 16, 0.24)' : 'rgba(255, 255, 255, 0.18)';
  const seamColor = light ? 'rgba(20, 18, 16, 0.16)' : 'rgba(255, 255, 255, 0.14)';
  const shadowFill = light ? 'rgba(0, 0, 0, 0.08)' : 'rgba(0, 0, 0, 0.26)';
  const innerHoodFill = light ? 'rgba(0, 0, 0, 0.14)' : 'rgba(0, 0, 0, 0.42)';
  const guideStroke = light ? 'rgba(122, 46, 46, 0.7)' : 'rgba(232, 180, 154, 0.78)';
  const textOnGarment = light ? '#1E1B18' : '#F6EFE8';

  const isHoodie = garmentType === 'hoodie' || garmentType === 'stonewashed';
  const isStonewashed = garmentType === 'stonewashed';
  const isBrandLogoPlacement =
    placement === 'logo-chest-7cm' ||
    placement === 'logo-sleeve-4cm' ||
    placement === 'logo-left-chest' ||
    placement === 'logo-leg-left';
  const logoFilter = light ? 'brightness(0.12)' : 'invert(1) brightness(0.95)';

  // هل يجب عرض منطقة الطباعة في الواجهة الحالية؟
  const showArtworkOnCurrentView =
    (view === 'front' && (placement === 'left-chest' || placement === 'center-chest' || placement === 'front-back')) ||
    (view === 'back' && (placement === 'full-back' || placement === 'front-back'));

  // Zone coordinates in SVG fallback (400 x 460)
  let zone = { x: 145, y: 145, w: 110, h: 120 };
  if (view === 'front') {
    if (placement === 'left-chest') {
      zone = { x: 214, y: 142, w: 52, h: 52 };
    } else {
      zone = { x: 144, y: 145, w: 112, h: 115 };
    }
  } else {
    zone = isHoodie
      ? { x: 136, y: 148, w: 128, h: 168 }
      : { x: 132, y: 126, w: 136, h: 175 };
  }

  const scaleFactor = artworkScale / 100;
  const artW = zone.w * scaleFactor;
  const artH = zone.h * scaleFactor;
  const artX = zone.x + (zone.w - artW) / 2 + artworkOffsetX;
  const artY = zone.y + (zone.h - artH) / 2 + artworkOffsetY;

  const photoUrl = resolvePhotoUrl(garmentId, garmentType, colorId, view);

  if (photoUrl) {
    const resolvedPrint =
      view === 'back'
        ? backPrintImage || printImage
        : frontPrintImage || printImage;
    const isCoordinatedFrontChestBadge =
      view === 'front' &&
      !uploadedImage &&
      frontPrintImage &&
      placement === 'front-back';

    // 1:1 studio photo print zones
    const isCrew = garmentType === 'crewneck' || garmentId === 'crewneck';
    const isStonewashedCut = garmentType === 'stonewashed' || garmentId === 'stonewashed';
    const isOversizeCut = garmentId === 'oversize';
    const isBackHoodie = view === 'back' && !isCrew && garmentType !== 'halfzip' && garmentType !== 'wideleg';

    let photoZone = { x: 33.5, y: 29, w: 33, h: 27 };
    if (view === 'front') {
      if (frontPrintIsBrandLogo && !uploadedImage) {
        if (placement === 'left-chest' || frontLogoPos === 'side') {
          photoZone = isCrew
            ? { x: 56.2, y: 22.8, w: 5.0, h: 4.0 }
            : { x: 56.2, y: 28.6, w: 4.8, h: 3.8 };
        } else {
          photoZone = isCrew
            ? { x: 45.9, y: 19.8, w: 8.2, h: 6.2 }
            : { x: 46.3, y: 27.8, w: 7.4, h: 5.6 };
        }
      } else if (placement === 'left-chest' || isCoordinatedFrontChestBadge) {
        if (isCrew) {
          photoZone = { x: 52.5, y: 22.5, w: 15.5, h: 14 };
        } else {
          photoZone = { x: 55.5, y: 27.5, w: 15, h: 13 };
        }
      } else if (isCrew) {
        photoZone = { x: 33, y: 21, w: 34, h: 29 };
      } else {
        photoZone = { x: 33.5, y: 29, w: 33, h: 27 };
      }
    } else if (isCrew) {
      photoZone = { x: 29.5, y: 20, w: 41, h: 42 };
    } else if (isStonewashedCut) {
      photoZone = { x: 31.5, y: 31.5, w: 37, h: 39 };
    } else if (isOversizeCut) {
      photoZone = { x: 31.5, y: 35.5, w: 37, h: 38.5 };
    } else {
      photoZone = { x: 32, y: 33.2, w: 36, h: 37.5 };
    }

    const pW = photoZone.w * scaleFactor;
    const pH = photoZone.h * scaleFactor;
    const pX = photoZone.x + (photoZone.w - pW) / 2 + (artworkOffsetX / 400) * 100;
    const pY = photoZone.y + (photoZone.h - pH) / 2 + (artworkOffsetY / 460) * 100;
    const displayIdea = ideaText?.trim()
      ? ideaText.trim().slice(0, 22) + (ideaText.trim().length > 22 ? '…' : '')
      : vibe || 'CUSTOM STUDIO';

    // Brand logo positions: 7 cm chest, 4 cm sleeve, Half-Zip chest side, Wide-Leg front leg
    let brandLogoStyle = null;
    if (isBrandLogoPlacement && (view === 'front' || placement === 'logo-leg-left')) {
      const isWideHoodieCut = garmentId === 'oversize' || garmentId === 'stonewashed' || garmentType === 'stonewashed';
      if (placement === 'logo-left-chest') {
        brandLogoStyle = {
          position: 'absolute',
          left: '57.2%',
          top: '29.2%',
          width: '4.6%',
          filter: logoFilter,
          opacity: 0.94,
          pointerEvents: 'none',
        };
      } else if (placement === 'logo-leg-left') {
        const isSecondLook = view === 'back';
        brandLogoStyle = {
          position: 'absolute',
          left: isSecondLook ? '58.8%' : '60.0%',
          top: isSecondLook ? '25.2%' : '24.2%',
          width: isSecondLook ? '4.3%' : '4.6%',
          filter: logoFilter,
          opacity: 0.94,
          pointerEvents: 'none',
        };
      } else if (placement === 'logo-sleeve-4cm') {
        const sleeveCoords = isWideHoodieCut
          ? { left: '78.6%', top: '80.0%', rot: '-5deg' }
          : garmentId === 'crewneck' || garmentType === 'crewneck'
            ? { left: '78.8%', top: '80.5%', rot: '-6deg' }
            : { left: '76.0%', top: '79.5%', rot: '-6deg' };
        brandLogoStyle = {
          position: 'absolute',
          left: sleeveCoords.left,
          top: sleeveCoords.top,
          width: '6.8%',
          transform: `rotate(${sleeveCoords.rot})`,
          filter: logoFilter,
          opacity: 0.94,
          pointerEvents: 'none',
        };
      } else {
        const isCrew = garmentId === 'crewneck' || garmentType === 'crewneck';
        const chestTop = isCrew ? '19.8%' : isWideHoodieCut ? '27.8%' : '28.8%';
        const chestWidth = isCrew ? '8.2%' : '7.4%';
        const chestLeft = isCrew ? '45.9%' : '46.3%';
        brandLogoStyle = {
          position: 'absolute',
          left: chestLeft,
          top: chestTop,
          width: chestWidth,
          filter: logoFilter,
          opacity: 0.94,
          pointerEvents: 'none',
        };
      }
    }

    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: maxWidth ? `${maxWidth}px` : compact ? '380px' : '480px',
          margin: '0 auto',
          userSelect: 'none',
          filter: flatSurface ? 'none' : 'drop-shadow(0 18px 28px rgba(0,0,0,0.28))',
        }}
      >
        <img
          src={photoUrl}
          alt={lang === 'ar' ? 'معاينة موك أب Kodi' : 'Kodi Garment Mockup Preview'}
          loading="lazy"
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            borderRadius: flatSurface ? '8px' : '14px',
          }}
        />
        {brandLogoStyle && (
          <img
            src="/kodi-logo.png"
            alt="Kodi Logo"
            style={brandLogoStyle}
          />
        )}
        {showArtworkOnCurrentView && (
          <div
            style={{
              position: 'absolute',
              left: `${pX}%`,
              top: `${pY}%`,
              width: `${pW}%`,
              height: `${pH}%`,
              border: showGuide ? `1.5px dashed ${guideStroke}` : 'none',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            {uploadedImage ? (
              <img
                src={uploadedImage}
                alt="Artwork preview"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: isBackHoodie ? 'center top' : 'center',
                  filter: artworkFilter !== 'none' ? artworkFilter : undefined,
                }}
              />
            ) : resolvedPrint ? (
              <img
                src={resolvedPrint}
                alt="Studio Print"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: isBackHoodie ? 'center top' : 'center',
                  opacity: 0.96,
                  filter:
                    view === 'front' && frontPrintIsBrandLogo
                      ? logoFilter
                      : 'drop-shadow(0 1px 3px rgba(0,0,0,0.22))',
                }}
              />
            ) : (
              <div
                style={{
                  width: '92%',
                  height: '90%',
                  borderRadius: '6px',
                  background: light ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(2px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2px',
                  padding: '4px',
                  textAlign: 'center',
                }}
              >
                <span
                  style={{
                    color: textOnGarment,
                    fontWeight: 800,
                    fontSize: placement === 'left-chest' ? '0.52rem' : compact ? '0.68rem' : '0.82rem',
                    fontFamily: 'Space Grotesk, Cairo, sans-serif',
                    lineHeight: 1.15,
                  }}
                >
                  {ideaText ? 'CUSTOM' : 'KODI'}
                </span>
                {placement !== 'left-chest' && (
                  <>
                    <span
                      style={{
                        color: textOnGarment,
                        opacity: 0.85,
                        fontSize: compact ? '0.48rem' : '0.56rem',
                        fontWeight: 600,
                        lineHeight: 1.15,
                      }}
                    >
                      {displayIdea}
                    </span>
                    <span
                      style={{
                        color: light ? '#7A2E2E' : '#E8B49A',
                        fontSize: compact ? '0.42rem' : '0.48rem',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                      }}
                    >
                      EXCLUSIVE ARTWORK
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 400 460"
      style={{
        width: '100%',
        maxWidth: maxWidth ? `${maxWidth}px` : compact ? '320px' : '460px',
        height: 'auto',
        filter: 'drop-shadow(0 18px 28px rgba(0,0,0,0.28))',
        userSelect: 'none',
      }}
      role="img"
      aria-label="معاينة موك أب Kodi"
    >
      <defs>
        {/* تدرج إضاءة ناعم لإعطاء حجم القماش */}
        <linearGradient id={`shade-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={light ? '0.18' : '0.1'} />
          <stop offset="55%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity={light ? '0.12' : '0.28'} />
        </linearGradient>

        {/* فلتر نسيج محجّر (Stonewashed Texture) */}
        {isStonewashed && (
          <filter id={`stonewash-${uid}`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="4" seed="11" result="noise" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.88  0 0 0 0 0.86  0 0 0 0 0.84  0 0 0 0.24 0"
              in="noise"
              result="washed"
            />
            <feComposite in="washed" in2="SourceAlpha" operator="in" result="clipped" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="clipped" />
            </feMerge>
          </filter>
        )}

        {/* قص منطقة الطباعة داخل جسم القطعة */}
        <clipPath id={`body-clip-${uid}`}>
          <path d="M118,86 L156,74 L244,74 L282,86 L346,162 L358,318 L316,322 L298,200 L294,398 L106,398 L102,200 L84,322 L42,318 L54,162 Z" />
        </clipPath>
      </defs>

      <g filter={isStonewashed ? `url(#stonewash-${uid})` : undefined}>
        {/* الجسم الرئيسي والأكمام (Drop Shoulder Oversized Silhouette) */}
        <path
          d="M118,86 L156,74 Q200,82 244,74 L282,86 L344,158 L358,312 L316,318 L296,204 L294,396 L106,396 L104,204 L84,318 L42,312 L56,158 Z"
          fill={colorHex}
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* تظليل ثلاثي الأبعاد للقماش */}
        <path
          d="M118,86 L156,74 Q200,82 244,74 L282,86 L344,158 L358,312 L316,318 L296,204 L294,396 L106,396 L104,204 L84,318 L42,312 L56,158 Z"
          fill={`url(#shade-${uid})`}
          pointerEvents="none"
        />

        {/* خطوط خياطة الأكتاف الساقطة (Drop Shoulder Seams) */}
        <path d="M104,204 L82,132" stroke={seamColor} strokeWidth="1.4" strokeDasharray="3 2" fill="none" />
        <path d="M296,204 L318,132" stroke={seamColor} strokeWidth="1.4" strokeDasharray="3 2" fill="none" />

        {/* ثنيات خفيفة تحت الإبط لإعطاء واقعية */}
        <path d="M104,204 Q112,216 116,232" stroke={shadowFill} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M296,204 Q288,216 284,232" stroke={shadowFill} strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* أساور الأكمام (Ribbed Cuffs) */}
        <path
          d="M42,312 L84,318 L81,342 L45,336 Z"
          fill={colorHex}
          stroke={strokeColor}
          strokeWidth="1.4"
        />
        <path d="M45,336 L81,342 L81,342" stroke={shadowFill} strokeWidth="3" opacity="0.5" />

        <path
          d="M358,312 L316,318 L319,342 L355,336 Z"
          fill={colorHex}
          stroke={strokeColor}
          strokeWidth="1.4"
        />

        {/* حزام الوسط (Ribbed Bottom Hem) */}
        <rect
          x="106"
          y="394"
          width="188"
          height="28"
          rx="4"
          fill={colorHex}
          stroke={strokeColor}
          strokeWidth="1.4"
        />
        <rect x="106" y="394" width="188" height="28" rx="4" fill={shadowFill} opacity="0.32" pointerEvents="none" />
        <line x1="108" y1="395" x2="292" y2="395" stroke={seamColor} strokeWidth="1.2" strokeDasharray="3 2" />

        {/* تفاصيل الكابيشو أو ياقة الكرونيك */}
        {isHoodie ? (
          view === 'front' ? (
            <g>
              {/* الكابيشو الأمامي مع تقاطع الرقبة المميز لـ Kodi Oversize */}
              <path
                d="M150,76 Q146,34 176,24 Q200,19 224,24 Q254,34 250,76 Q226,104 200,108 Q174,104 150,76 Z"
                fill={colorHex}
                stroke={strokeColor}
                strokeWidth="1.6"
              />
              {/* التجويف الداخلي للكابيشو */}
              <path
                d="M164,74 Q166,42 200,38 Q234,42 236,74 Q216,96 200,102 Q184,96 164,74 Z"
                fill={innerHoodFill}
              />
              {/* تقاطع الكابيشو عند الرقبة */}
              <path d="M166,76 Q192,98 214,106" stroke={strokeColor} strokeWidth="1.6" fill="none" />
              <path d="M234,76 Q208,98 186,106" stroke={strokeColor} strokeWidth="1.6" fill="none" />
            </g>
          ) : (
            <g>
              {/* الكابيشو من الخلف */}
              <path
                d="M154,75 Q172,56 200,56 Q228,56 246,75 L254,112 Q226,136 200,136 Q174,136 146,112 Z"
                fill={colorHex}
                stroke={strokeColor}
                strokeWidth="1.6"
              />
              <path
                d="M154,75 Q200,88 246,75"
                stroke={shadowFill}
                strokeWidth="3"
                fill="none"
              />
              <path d="M148,112 Q200,134 252,112" stroke={seamColor} strokeWidth="1.3" strokeDasharray="3 2" fill="none" />
            </g>
          )
        ) : (
          /* ياقة الكرونيك الدائرية (Ribbed Crewneck Collar) */
          <g>
            {view === 'front' ? (
              <>
                <path
                  d="M156,74 Q200,114 244,74 Q236,64 200,68 Q164,64 156,74 Z"
                  fill={innerHoodFill}
                  stroke={strokeColor}
                  strokeWidth="1.4"
                />
                <path
                  d="M150,76 Q200,124 250,76"
                  stroke={strokeColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.35"
                />
                <path
                  d="M152,75 Q200,122 248,75"
                  stroke={seamColor}
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                  fill="none"
                />
              </>
            ) : (
              <>
                <path
                  d="M156,74 Q200,90 244,74 Q230,68 200,70 Q170,68 156,74 Z"
                  fill={innerHoodFill}
                  stroke={strokeColor}
                  strokeWidth="1.4"
                />
                <path
                  d="M153,77 Q200,95 247,77"
                  stroke={seamColor}
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                  fill="none"
                />
              </>
            )}
          </g>
        )}

        {/* جيب الكانجارو الأمامي للهودي */}
        {isHoodie && view === 'front' && (
          <g>
            <path
              d="M142,292 L258,292 L274,358 L266,393 L134,393 L126,358 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M142,292 L258,292 L274,358 L266,393 L134,393 L126,358 Z"
              fill={shadowFill}
              opacity="0.16"
              pointerEvents="none"
            />
            {/* فتحتا اليد */}
            <path d="M142,292 L126,358" stroke={seamColor} strokeWidth="2" />
            <path d="M258,292 L274,358" stroke={seamColor} strokeWidth="2" />
            <path
              d="M145,296 L255,296"
              stroke={seamColor}
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
          </g>
        )}
      </g>

      {/* لوجو Kodi الرسمي (7 سم نص الصدر أو 4 سم على الكم) */}
      {isBrandLogoPlacement && view === 'front' && (
        <g clipPath={`url(#body-clip-${uid})`} style={{ filter: logoFilter, opacity: 0.94 }}>
          {placement === 'logo-sleeve-4cm' ? (
            <image
              href="/kodi-logo.png"
              x="323"
              y="286"
              width="26"
              height="18"
              transform="rotate(-8 336 295)"
              preserveAspectRatio="xMidYMid meet"
            />
          ) : (
            <image
              href="/kodi-logo.png"
              x="176"
              y="168"
              width="48"
              height="32"
              preserveAspectRatio="xMidYMid meet"
            />
          )}
        </g>
      )}

      {/* منطقة معاينة الطباعة والتصميم */}
      {showArtworkOnCurrentView && (
        <g clipPath={`url(#body-clip-${uid})`}>
          {showGuide && (
            <rect
              x={zone.x}
              y={zone.y}
              width={zone.w}
              height={zone.h}
              rx="6"
              fill="none"
              stroke={guideStroke}
              strokeWidth="1.3"
              strokeDasharray="4 3"
            />
          )}

          {uploadedImage ? (
            <image
              href={uploadedImage}
              x={artX}
              y={artY}
              width={artW}
              height={artH}
              preserveAspectRatio="xMidYMid meet"
              style={artworkFilter !== 'none' ? { filter: artworkFilter } : undefined}
            />
          ) : (
            <g>
              {/* معاينة تيبوجرافي افتراضية تعبر عن OnePiece */}
              <rect
                x={zone.x + 6}
                y={zone.y + 8}
                width={zone.w - 12}
                height={zone.h - 16}
                rx="6"
                fill={light ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.05)'}
              />
              <text
                x={zone.x + zone.w / 2}
                y={zone.y + zone.h / 2 - (placement === 'left-chest' ? 4 : 12)}
                textAnchor="middle"
                fill={textOnGarment}
                fontWeight="800"
                fontSize={placement === 'left-chest' ? '9' : '14'}
                fontFamily="Space Grotesk, Cairo, sans-serif"
              >
                KODI
              </text>
              {placement !== 'left-chest' && (
                <>
                  <text
                    x={zone.x + zone.w / 2}
                    y={zone.y + zone.h / 2 + 8}
                    textAnchor="middle"
                    fill={textOnGarment}
                    opacity="0.82"
                    fontSize="8.5"
                    fontWeight="600"
                  >
                    {ideaText?.trim()
                      ? ideaText.trim().slice(0, 22) + (ideaText.trim().length > 22 ? '…' : '')
                      : vibe || 'CUSTOM STUDIO'}
                  </text>
                  <text
                    x={zone.x + zone.w / 2}
                    y={zone.y + zone.h / 2 + 24}
                    textAnchor="middle"
                    fill={light ? '#7A2E2E' : '#E8B49A'}
                    fontSize="7.5"
                    fontWeight="700"
                  >
                    EXCLUSIVE ARTWORK
                  </text>
                </>
              )}
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
