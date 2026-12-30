import { __ } from '@wordpress/i18n';
import { decodeEntities } from '../Const/decode';
import { tiktokVerifyIcon } from '../Const/icons';
import { safeUrl } from '../Const/sanitize';

const Profile = ({ isProfileImg, userInfo, isDisplayName, isShareBtn, isFollowing, isFollowers, isTotalLike, isBio, isBackend = false }) => {
    // In the editor a click on a link would open TikTok in place of the editor.
    const onClick = isBackend ? event => event.preventDefault() : undefined;

    return <div className='ttpProfile'>
        <div className='btiktokUserProfileInfo'>
            <div className='btiktokProfileInfo'>
                {isProfileImg && <div className='btiktokProfileImg'>
                    <img src={safeUrl(userInfo.avatar_url)} alt='' />
                </div>}

                <div className='btiktokDisplayNameShare'>
                    {isDisplayName && <a onClick={onClick} href={safeUrl(userInfo.profile_deep_link)}>
                        {decodeEntities(userInfo.display_name)}
                        {userInfo.is_verified && tiktokVerifyIcon}
                    </a>}
                    {isShareBtn && <a className='ttpShareBtn' onClick={onClick} href={safeUrl(userInfo.profile_deep_link)}>{__('Share', 'b-tiktok-feed')}</a>}
                </div>
            </div>

            <div className='btiktokSocialCount'>
                <ul>
                    {isFollowing && <li><span>{userInfo.following_count}</span>{__('Following', 'b-tiktok-feed')}</li>}
                    {isFollowers && <li><span>{userInfo.follower_count}</span>{__('Followers', 'b-tiktok-feed')}</li>}
                    {isTotalLike && <li><span>{userInfo.likes_count}</span>{__('Likes', 'b-tiktok-feed')}</li>}
                </ul>
            </div>

            {isBio && <div className='btiktokUserBio'>
                <p>{decodeEntities(userInfo.bio_description)}</p>
            </div>}
        </div>
    </div>;
};
export default Profile;
