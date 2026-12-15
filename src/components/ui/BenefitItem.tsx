import { Icon } from './Icon';

/** One item of the trust strip: icon, short title and one line of text. */
export function BenefitItem({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <li className="benefit">
      <span className="benefit__icon">
        <Icon name={icon} size={24} />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </li>
  );
}
