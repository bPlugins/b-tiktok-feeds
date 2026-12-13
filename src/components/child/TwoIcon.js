import { comment, heart } from '../../Const/icons';

const TwoIcon = ({ overlyIcon, comment_count, like_count }) => {
    return <>
        <p>{comment('#fff', overlyIcon?.size)}<span>{comment_count}</span></p>
        <p>{heart('#fff', overlyIcon?.size)}<span>{like_count}</span></p>
    </>;
};
export default TwoIcon;
