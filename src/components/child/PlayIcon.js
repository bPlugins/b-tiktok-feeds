import { playCount } from '../../Const/icons';

const PlayIcon = ({ overlyIcon, view_count }) => {
    return <p>{playCount('#fff', overlyIcon?.size)} <span>{view_count}</span></p>;
};
export default PlayIcon;
