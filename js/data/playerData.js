export const playerData = {
    width: 96,
    height: 96,
    speed: 200,
    collisionRadius: 25,
    collisionOffsetY: 0, // shifts the collision circle from sprite-center
    collisionDamage: 1,
    groundOffsetY: 58, // vertical anchor point used for shadow + draw-order sorting
    maxHealth: 3,
    invincibilityDuration: 2,
    pushbackForce: 520,
    animData: {
            sheets:     ["player_sheet3"],
            frameWidth: 96,
            frameHeight: 96,
            initialState: "idle",
            states: {
                idle:       {row: 0, frameCount: 7, frameInterval: 0.1,  startFrame: 0, loop: true },
                moveDown:   {row: 3, frameCount: 7, frameInterval: 0.1,  startFrame: 0, loop: true },
                moveUp:     {row: 3, frameCount: 7, frameInterval: 0.1,  startFrame: 0, loop: true },
                moveLeft:   {row: 1, frameCount: 7, frameInterval: 0.1,  startFrame: 0, loop: false },
                moveRight:  {row: 2, frameCount: 7, frameInterval: 0.1,  startFrame: 0, loop: false },
                hit:        {row: 0, frameCount: 7, frameInterval: 0.1,  startFrame: 0, loop: false, locked: true, next: "idle" },
                death:      {row: 0, frameCount: 7, frameInterval: 0.1,  startFrame: 0, loop: false, locked: true },
            }
        }
}

// https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/#sex=female&body=Body_Color_light&expression=Neutral_light&hair=Long_center_part_black&head=Human_Female_Small_light&eyebrows=Thin_Eyebrows_black&nose=Straight_nose_light&shoes=Sandals_brown&clothes=Original_Sleeveless_white&legs=Short_Shorts_black&weapon=Whip_walnut&eyes=Eye_Color_brown
// https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/#sex=female&body=Body_Color_light&expression=Neutral_light&hair=Long_straight_black&head=Human_Female_Small_light&eyebrows=Thin_Eyebrows_black&nose=Straight_nose_light&shoes=Sandals_brown&legs=Short_Shorts_black&ponytail=Short_Topknot_black&weapon=Scimitar_scimitar&dress=Slit_dress_yellow&clothes=Original_Sleeveless_yellow&eyes=Eye_Color_brown