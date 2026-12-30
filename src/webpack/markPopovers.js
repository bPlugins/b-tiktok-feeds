// Webpack loader for the controls of bpl-tools: their pop-overs open outside the block's panels, so they get this block's own class too.
module.exports = source => source.replace(/contentClassName='bPlDropdownPopover'/g, "contentClassName='bPlDropdownPopover btiktokControls'");
