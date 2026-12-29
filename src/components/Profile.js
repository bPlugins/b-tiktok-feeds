import { __ } from '@wordpress/i18n';
import { decodeEntities } from '@wordpress/html-entities';
import { tiktokVerifyIcon } from '../Const/icons';
import { safeUrl } from '../Const/sanitize';

const Profile = ({ isProfileImg, userInfo, isDisplayName, isShareBtn, isFollowing, isFollowers, isTotalLike, isBio }) => {
    return <div className='ttpProfile'>
        <div className='ttpUserProfileInfo'>
            <div className='ttpProfileInfo'>
                {isProfileImg && <div className='ttpProfileImg'>
                    <img src={safeUrl(userInfo.avatar_url)} alt='' />
                </div>}

                <div className='ttpDisplayNameShare'>
                    {isDisplayName && <a href={safeUrl(userInfo.profile_deep_link)}>
                        {decodeEntities(userInfo.display_name)}
                        {userInfo.is_verified && tiktokVerifyIcon}
                    </a>}
                    {isShareBtn && <a className='ttpShareBtn' href={safeUrl(userInfo.profile_deep_link)}>{__('Share', 'b-tiktok-feed')}</a>}
                </div>
            </div>

            <div className='ttpSocialCount'>
                <ul>
                    {isFollowing && <li><span>{userInfo.following_count}</span>{__('Following', 'b-tiktok-feed')}</li>}
                    {isFollowers && <li><span>{userInfo.follower_count}</span>{__('Followers', 'b-tiktok-feed')}</li>}
                    {isTotalLike && <li><span>{userInfo.likes_count}</span>{__('Likes', 'b-tiktok-feed')}</li>}
                </ul>
            </div>

            {isBio && <div className='ttpUserBio'>
                <p>{decodeEntities(userInfo.bio_description)}</p>
            </div>}
        </div>
    </div>;
};
export default Profile;
