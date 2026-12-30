import { playCount } from '../../Const/icons';

const PlayIcon = ({ overlyIcon, view_count }) => {
    return <p>{playCount('currentColor', overlyIcon?.size)} <span>{view_count}</span></p>;
};
export default PlayIcon;
