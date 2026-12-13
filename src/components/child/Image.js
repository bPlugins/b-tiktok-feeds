import { safeUrl } from '../../Const/sanitize';

const Image = ({ cover_image_url }) => {
    return <img src={safeUrl(cover_image_url)} alt='' />;
};
export default Image;
