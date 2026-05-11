let isPlaying = false;
let onionSkin = false;

function windowResized()
{
  resizeCanvas(windowWidth, windowHeight);
}

function playPauseAction()
{
  isPlaying = !isPlaying;
  polygui.playPause.selected = isPlaying;
}

function onionSkinAction()
{
  onionSkin = !onionSkin;
  polygui.onionSkin.selected = onionSkin;
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  colorMode(RGB);
  
  polygui.add(new RadioGroup(
    5, 5, "VERTICAL",
    [
      new Button("Edit Mode", targetMode(EDIT_MODE)),
      new Button("Wire Mode", targetMode(WIRE_MODE)),
      new Button("Preview Mode", targetMode(OBJ_MODE)),
    ]
  ));
  
  polygui.toolSelect = new RadioGroup(
    94, 5, "HORIZONTAL",
    [
      new Button("Cursor (c)", targetTool(CURSOR_TOOL)),
      new Button("Delete (x)", targetTool(DELETE_TOOL)),
      new Button("Insert (i)", targetTool(ADD_TOOL)),
      new Button("Translate (g)", targetTool(MOVE_TOOL)),
      new Button("Rotate (r)", targetTool(ROTATE_TOOL)),
      new Button("Scale (s)", targetTool(SCALE_TOOL)),
      new Button("Select", targetTool(SELECT_TOOL)),
    ], 3
  );
  polygui.add(polygui.toolSelect);

  polygui.playPause = new Button("   Play (p)  ", playPauseAction, 330, 5);
  polygui.add(polygui.playPause);
  
  polygui.onionSkin = new Button("   Onion Skin   ", onionSkinAction, 330, 25);
  polygui.add(polygui.onionSkin);

  polygui.add(new Canvas(5, 70, windowWidth-115, windowHeight-75-50));
  
  polygui.frames = new RadioGroup(
    5, windowHeight-50, "HORIZONTAL",
    [
      new Button("1", targetSetFrame(1)),
    ]
  );
  polygui.add(polygui.frames);
  
  polygui.add(new Button("Duplicate (d)", targetDuplicateFrame, 5, windowHeight-25));
  polygui.add(new Button("Delete", targetDeleteFrame, 85, windowHeight-25));
  
  polygui.colorSelector = new ColorSelector(windowWidth-105,50);
  polygui.add(polygui.colorSelector);
}

function draw() {
  background(80);
  polygui.draw();
}

function animLoop()
{
  if (isPlaying)
  {
    polyscene.gotoFrame((polyscene.index+1) % polyscene.frames.length);
  }
  setTimeout(animLoop, 1000/12);
}

animLoop();

function keyPressed()
{
  if (keyCode == 39)
  {
    // go forward one frame
    if (polyscene.index < polyscene.frames.length-1)
      polyscene.gotoFrame(polyscene.index+1)
  }
  if (keyCode == 37)
  {
    // go back one frame
    if (polyscene.index > 0)
      polyscene.gotoFrame(polyscene.index-1)
  }
  
  // frame duplicate hotkey
  if (key == "d")
  {
    targetDuplicateFrame();
  }
  
  // tool select hotkeys
  if (key == "c" || keyCode == 27)
  {
    // Cursor (c)
    polygui.setTool(CURSOR_TOOL)
  }
  if (key == "x")
  {
    // Delete (x)
    polygui.setTool(DELETE_TOOL)
  }
  if (key == "i")
  {
    // Insert (i)
    polygui.setTool(ADD_TOOL)
  }
  
  if (key == "g")
  {
    // Translate (g)
    polygui.setTool(MOVE_TOOL)
  }
  if (key == "r")
  {
    // Rotate (r)
    polygui.setTool(ROTATE_TOOL)
  }
  if (key == "s")
  {
    // Scale (s)
    polygui.setTool(SCALE_TOOL)
  }
  
  if (key == "k")
  {
    // pull color from selected shape
    var [r,g,b] = polyscene.getSelectedPoly()[0].color;
    polygui.colorSelector.setRGB(r,g,b);
  }

  if (key == "p")
  {
    playPauseAction();
  }
  
  /*              EXPORTERS         */
  var colvertexport = ()=>{
    var out = [];
    // first save color
    out.push(parseInt(polygon.color[0]))
    out.push(parseInt(polygon.color[1]))
    out.push(parseInt(polygon.color[2]))

    // then geometry
    for (var p of polygon.points)
    {
      out.push(parseInt(p.x));
      out.push(parseInt(p.y));
    }
    return JSON.stringify(out)+",\n";
  };
  
  var lcgexport = ()=>
  {
    var out = [];
    // color should be string
    // out.push(parseInt(polygon.color[0]))
    mycolor = `rgb(${polygon.color[0]},${polygon.color[1]},${polygon.color[2]})`;

    // then geometry
    for (var p of polygon.points)
    {
      out.push(parseInt(p.x));
      out.push(parseInt(p.y));
    }
    return `objects.push(new Polygon(${JSON.stringify(out)}, ${mycolor}))\n`;
  }
  
  /* Call Export                */
  
  if (key == "~")
  {
    var printOut = "";
    for (var polygon of polyscene.current())
    {
      printOut += (lcgexport())
    }
    console.log(printOut);
  }
}