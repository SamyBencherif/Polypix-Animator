function loadVertices(graphic, vertices, checkSelected)
{
  for (var v of vertices)
  {
    if (v.selected && checkSelected)
      graphic.stroke(255,100,0);
    else if (checkSelected)
      graphic.stroke(0);
    
    graphic.vertex(v.x, v.y);
  }
}

const polyscene = {
  frames: [
    [],
  ],
  index: 0,
  previous: ()=>{
    if (polyscene.index) return polyscene.frames[polyscene.index-1]; else return [];
  },
  current: ()=>polyscene.frames[polyscene.index],
  getSelected: ()=>{
    var selected = [];
    for (var polygon of polyscene.current())
    {
      for (var point of polygon.points)
      {
        if (point.selected)
          selected.push(point);
      }
    }
    return selected;
  },
  getSelectedPoly: ()=>{
    var selected = [];
    for (var polygon of polyscene.current())
    {
      for (var point of polygon.points)
      {
        if (point.selected && selected.indexOf(polygon) == -1)
          selected.push(polygon);
      }
    }
    return selected;
  },
  gotoFrame: (index) => {
    // unselect current frame if it still exists
    // var curFrameBtn = polygui.frames.buttons[polyscene.index];
    // if (curFrameBtn)
      // curFrameBtn.selected = false;

    // selected new frame
    var newFrameBtn = polygui.frames.buttons[index];
    polygui.frames.setSelected(newFrameBtn);
    
    // set index
    polyscene.index = index;
  },
  cloneFrame: (frame) => {
    /*
    A frame is a list of polygons
    A polygon has points and color
    points is a list of object[x,y]
    color is a list[3] of primitives
    
    points may have additional props, such as
    "selected", but we do not want to copy these
    */
    
    var dupFrame = [];
    for (var poly of frame)
    {
      var dupPolygon = {points:[], color:[]};
      for (var v of poly.points)
      {
        dupPolygon.points.push({x:v.x, y:v.y});
      }
      dupPolygon.color = [
        poly.color[0], poly.color[1], 
        poly.color[2], poly.color[3]
      ]
      dupFrame.push(dupPolygon);
    }
    return dupFrame;
  }
}