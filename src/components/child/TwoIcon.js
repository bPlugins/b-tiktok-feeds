import { comment, heart } from '../../Const/icons';

const TwoIcon = ({ overlyIcon, comment_count, like_count }) => {
    return <>
        <p>{comment('currentColor', overlyIcon?.size)}<span>{comment_count}</span></p>
        <p>{heart('currentColor', overlyIcon?.size)}<span>{like_count}</span></p>
    </>;
};
export default TwoIcon;
