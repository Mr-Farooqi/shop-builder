import BharatBasketTemplate from './BharatBasketTemplate';
import ModernMartTemplate from './ModernMartTemplate';
import LuxeBoutiqueTemplate from './LuxeBoutiqueTemplate';
import CyberTechTemplate from './CyberTechTemplate';

export default function TemplateRenderer({ templateId, shop, categories, products, isPreview = false }) {
  const props = { shop, categories, products, isPreview };
  switch (templateId) {
    case 'bharat-basket':
      return <BharatBasketTemplate {...props} />;
    case 'luxe-boutique':
      return <LuxeBoutiqueTemplate {...props} />;
    case 'cyber-tech':
      return <CyberTechTemplate {...props} />;
    case 'modern-mart':
    default:
      return <ModernMartTemplate {...props} />;
  }
}
