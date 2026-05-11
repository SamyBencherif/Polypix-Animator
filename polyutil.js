function insert(arr, index, value)
{
  return arr.slice(0,index).concat([value])
    .concat(arr.slice(index))
}

function loadFrame(data)
{
  for (var polymin of data)
  {
    var coords = polymin.slice(3);
    var points = [];
    for (var i=0; i<coords.length-1; i+=2)
    {
      points.push({x: coords[i], y: coords[i+1]});
    }
    polyscene.current().push({points, color: [polymin[0],polymin[1],polymin[2],255]})
  }
}